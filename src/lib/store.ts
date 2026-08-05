import { randomUUID } from "crypto";
import { promises as fs } from "fs";
import path from "path";
import { neon } from "@neondatabase/serverless";
import type { WaitlistInsert, WaitlistSignup } from "./types";
import { getSupabaseAdmin, isSupabaseConfigured } from "./supabase";

const LOCAL_FILE = path.join(process.cwd(), "data", "waitlist.json");

function isDatabaseUrlConfigured(): boolean {
  return Boolean(process.env.DATABASE_URL);
}

function shouldUseLocalStore(): boolean {
  if (isSupabaseConfigured() || isDatabaseUrlConfigured()) return false;
  return (
    process.env.WAITLIST_STORE === "local" ||
    process.env.NODE_ENV !== "production"
  );
}

async function ensureLocalFile(): Promise<void> {
  await fs.mkdir(path.dirname(LOCAL_FILE), { recursive: true });
  try {
    await fs.access(LOCAL_FILE);
  } catch {
    await fs.writeFile(LOCAL_FILE, "[]\n", "utf8");
  }
}

async function readLocal(): Promise<WaitlistSignup[]> {
  await ensureLocalFile();
  const raw = await fs.readFile(LOCAL_FILE, "utf8");
  return JSON.parse(raw) as WaitlistSignup[];
}

async function writeLocal(rows: WaitlistSignup[]): Promise<void> {
  await ensureLocalFile();
  await fs.writeFile(LOCAL_FILE, `${JSON.stringify(rows, null, 2)}\n`, "utf8");
}

export type InsertResult =
  | { ok: true; data: WaitlistSignup }
  | { ok: false; status: number; error: string; code?: string };

async function insertViaNeon(input: WaitlistInsert): Promise<InsertResult> {
  const sql = neon(process.env.DATABASE_URL!);

  try {
    const rows = await sql`
      insert into waitlist_signups (full_name, email, phone, referral_source, market)
      values (
        ${input.full_name},
        ${input.email ?? null},
        ${input.phone ?? null},
        ${input.referral_source},
        ${input.market}
      )
      returning id, full_name, email, phone, referral_source, market, created_at
    `;

    const row = rows[0] as WaitlistSignup | undefined;
    if (!row) {
      return {
        ok: false,
        status: 500,
        error: "Could not save your signup. Please try again.",
        code: "empty_result",
      };
    }

    return {
      ok: true,
      data: {
        ...row,
        created_at:
          typeof row.created_at === "string"
            ? row.created_at
            : new Date(row.created_at).toISOString(),
      },
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    if (message.includes("23505") || /duplicate key/i.test(message)) {
      return {
        ok: false,
        status: 409,
        error: "You are already on the waitlist for this market.",
        code: "duplicate",
      };
    }

    console.error("Postgres insert failed:", error);
    return {
      ok: false,
      status: 500,
      error: "Could not save your signup. Please try again.",
      code: "postgres_error",
    };
  }
}

async function insertViaSupabase(input: WaitlistInsert): Promise<InsertResult> {
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("waitlist_signups")
    .insert({
      full_name: input.full_name,
      email: input.email ?? null,
      phone: input.phone ?? null,
      referral_source: input.referral_source,
      market: input.market,
    })
    .select()
    .single();

  if (error) {
    if (error.code === "23505") {
      return {
        ok: false,
        status: 409,
        error: "You are already on the waitlist for this market.",
        code: "duplicate",
      };
    }

    console.error("Supabase insert failed:", error);
    return {
      ok: false,
      status: 500,
      error: "Could not save your signup. Please try again.",
      code: error.code,
    };
  }

  return { ok: true, data: data as WaitlistSignup };
}

async function insertViaLocal(input: WaitlistInsert): Promise<InsertResult> {
  try {
    const rows = await readLocal();
    const emailKey = input.email?.toLowerCase() ?? null;
    const duplicate = rows.find(
      (row) =>
        row.market === input.market &&
        ((emailKey && row.email?.toLowerCase() === emailKey) ||
          (input.phone && row.phone === input.phone)),
    );

    if (duplicate) {
      return {
        ok: false,
        status: 409,
        error: "You are already on the waitlist for this market.",
        code: "duplicate",
      };
    }

    const row: WaitlistSignup = {
      id: randomUUID(),
      full_name: input.full_name,
      email: input.email ?? null,
      phone: input.phone ?? null,
      referral_source: input.referral_source,
      market: input.market,
      created_at: new Date().toISOString(),
    };

    rows.push(row);
    await writeLocal(rows);
    return { ok: true, data: row };
  } catch (error) {
    console.error("Local store insert failed:", error);
    return {
      ok: false,
      status: 500,
      error:
        "Could not save your signup. Local file storage is unavailable in this environment — configure DATABASE_URL or Supabase.",
      code: "local_store_error",
    };
  }
}

export async function insertSignup(
  input: WaitlistInsert,
): Promise<InsertResult> {
  if (isSupabaseConfigured()) {
    return insertViaSupabase(input);
  }

  if (isDatabaseUrlConfigured()) {
    return insertViaNeon(input);
  }

  if (shouldUseLocalStore()) {
    return insertViaLocal(input);
  }

  return {
    ok: false,
    status: 503,
    error:
      "Waitlist storage is not configured. Set DATABASE_URL, Supabase env vars, or WAITLIST_STORE=local for local demos.",
    code: "misconfigured",
  };
}

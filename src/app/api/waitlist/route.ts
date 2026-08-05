import { NextResponse } from "next/server";
import { insertSignup } from "@/lib/store";
import { signupSchema } from "@/lib/validation";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    let body: unknown;

    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { error: "Invalid JSON body.", fields: {} },
        { status: 400 },
      );
    }

    const parsed = signupSchema.safeParse(body);

    if (!parsed.success) {
      const fields: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? "form");
        if (!fields[key]) fields[key] = issue.message;
      }

      return NextResponse.json(
        {
          error: "Please fix the highlighted fields.",
          fields,
        },
        { status: 400 },
      );
    }

    const result = await insertSignup(parsed.data);

    if (!result.ok) {
      return NextResponse.json(
        { error: result.error, code: result.code, fields: {} },
        { status: result.status },
      );
    }

    return NextResponse.json(
      {
        ok: true,
        id: result.data.id,
        message: "You are on the Mal Egypt waitlist.",
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("Unexpected waitlist API error:", error);
    return NextResponse.json(
      {
        error: "Something went wrong while saving your signup. Please try again.",
        fields: {},
        code: "unexpected",
      },
      { status: 500 },
    );
  }
}

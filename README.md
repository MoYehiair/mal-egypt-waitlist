# Mal Egypt Waitlist

Standalone waitlist for testing lending-product appetite in **Egypt**. Built with Next.js (App Router) for SSR/SSG SEO, a typed Postgres schema, and a single polished mobile-first page.

**Live:** [https://mal-egypt-waitlist.vercel.app](https://mal-egypt-waitlist.vercel.app)

## Why Next.js

Search discoverability is a hard requirement. Next.js App Router gives server-rendered HTML, first-class `metadata` / JSON-LD, and file-based `sitemap.xml` + `robots.txt` without a separate static pipeline. A client-only SPA would need extra work for the same SEO baseline.

## One-command local setup

```bash
npm run setup
```

This installs dependencies, creates `.env.local` (local JSON store), and starts the dev server at [http://localhost:3000](http://localhost:3000).

Manual equivalent:

```bash
npm install
cp .env.example .env.local
npm run dev
```

With `WAITLIST_STORE=local` (default in `.env.example`), signups are written to `data/waitlist.json` — no cloud database required for local demos. **Do not use the local file store on Vercel** (read-only serverless filesystem).

## Environment variables

| Variable | Required | Description |
|---|---|---|
| `WAITLIST_STORE` | Local only | Set to `local` for file-backed storage during local demos. |
| `DATABASE_URL` | Prod* | Neon / Postgres connection string (used by the live deploy). |
| `NEXT_PUBLIC_SUPABASE_URL` | Alt* | Supabase project URL (takes priority when set). |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Alt* | Anon key (works with the RLS insert policy). |
| `SUPABASE_SERVICE_ROLE_KEY` | Alt* | Preferred server key for inserts (keep secret). |
| `NEXT_PUBLIC_SITE_URL` | Prod | Canonical site URL, e.g. `https://mal-egypt-waitlist.vercel.app` |

\*Production needs **either** `DATABASE_URL` **or** Supabase keys. Local demos can use `WAITLIST_STORE=local` instead.

## Schema migration

### Neon / any Postgres

1. Create a Postgres database (Neon, RDS, etc.).
2. Run [`supabase/migrations/001_waitlist_signups_postgres.sql`](supabase/migrations/001_waitlist_signups_postgres.sql).
3. Set `DATABASE_URL` in `.env.local` / Vercel and remove `WAITLIST_STORE`.

Quick claimable Neon DB (expires in 72h unless claimed):

```bash
npx neon-new -y -e .env.neon -k DATABASE_URL -s supabase/migrations/001_waitlist_signups_postgres.sql
```

### Supabase

1. Create a free project at [supabase.com](https://supabase.com).
2. Open **SQL Editor** → New query.
3. Paste and run [`supabase/migrations/001_waitlist_signups.sql`](supabase/migrations/001_waitlist_signups.sql) (includes RLS).
4. Copy Project URL + anon/service keys into env.
5. Remove `WAITLIST_STORE` and set `NEXT_PUBLIC_SITE_URL`.

### Captured fields

| Column | Type | Notes |
|---|---|---|
| `id` | `uuid` | Primary key |
| `full_name` | `text` | Required, min 2 chars |
| `email` | `text` nullable | Email **or** phone required |
| `phone` | `text` nullable | Email **or** phone required |
| `referral_source` | `text` | search / social / friend / ads / other |
| `market` | `text` | `egypt` (also allows pakistan, philippines) |
| `created_at` | `timestamptz` | UTC default `now()` |

Unique indexes prevent duplicate email/phone per market.

## Scripts

| Command | Purpose |
|---|---|
| `npm run setup` | Install + env bootstrap + `next dev` |
| `npm run dev` | Local development |
| `npm run build` | Production build |
| `npm run start` | Serve production build |
| `npm run lint` | ESLint |

## SEO checklist

- Descriptive `<title>` + `<meta description>` via Next metadata API
- `WebPage` JSON-LD on the homepage
- `/sitemap.xml` with the homepage entry
- `/robots.txt` allowing crawl + sitemap pointer

## Deploy (Vercel)

```bash
npx vercel login
npx vercel --prod
```

Set `DATABASE_URL` (or Supabase keys) and `NEXT_PUBLIC_SITE_URL` in the Vercel project, then redeploy.

## What I'd do with 2 more hours

1. Wire a lightweight admin view (password-protected) to export CSV of Egypt signups and chart referral sources.
2. Add UTM capture (`utm_source` / `utm_campaign`) into `referral_source` enrichment and A/B the hero headline.
3. Run Lighthouse CI in GitHub Actions and add Arabic copy (`lang` toggle) for bilingual Egypt reach.

## Stack

- Next.js 16 + React 19 + TypeScript
- Tailwind CSS v4
- Zod validation
- Neon Postgres (production) / Supabase / local JSON (dev)

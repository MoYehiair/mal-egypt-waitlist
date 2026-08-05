-- Postgres schema for Mal waitlist (Neon / any Postgres)
-- For Supabase (with RLS), use 001_waitlist_signups.sql instead.

create extension if not exists "pgcrypto";

create table if not exists public.waitlist_signups (
  id uuid primary key default gen_random_uuid(),
  full_name text not null
    constraint full_name_not_blank check (char_length(trim(full_name)) >= 2),
  email text
    constraint email_format check (
      email is null or email ~* '^[A-Za-z0-9._%+\-]+@[A-Za-z0-9.\-]+\.[A-Za-z]{2,}$'
    ),
  phone text
    constraint phone_format check (
      phone is null or phone ~ '^\+?[0-9][0-9\s\-]{7,18}$'
    ),
  referral_source text not null
    constraint referral_source_not_blank check (char_length(trim(referral_source)) >= 1),
  market text not null default 'egypt'
    constraint market_allowed check (market in ('egypt', 'pakistan', 'philippines')),
  created_at timestamptz not null default timezone('utc', now()),
  constraint contact_required check (email is not null or phone is not null)
);

create unique index if not exists waitlist_signups_email_market_uidx
  on public.waitlist_signups (lower(email), market)
  where email is not null;

create unique index if not exists waitlist_signups_phone_market_uidx
  on public.waitlist_signups (phone, market)
  where phone is not null;

create index if not exists waitlist_signups_created_at_idx
  on public.waitlist_signups (created_at desc);

create index if not exists waitlist_signups_market_idx
  on public.waitlist_signups (market);

comment on table public.waitlist_signups is
  'Waitlist signups for Mal lending product market tests';

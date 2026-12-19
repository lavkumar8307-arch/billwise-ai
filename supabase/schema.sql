-- Run this in your Supabase SQL Editor to create the bill_audits table.
-- Privacy-by-design: stores only masked audit summaries (no raw bill images or unmasked names).

create table if not exists public.bill_audits (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  utility_type text not null check (utility_type in ('electricity', 'water')),
  utility_board text,
  district text not null,
  billing_month text not null,
  billed_units numeric,
  billed_amount numeric,
  expected_amount numeric,
  variance_rupees numeric,
  verdict text not null,
  confidence text not null,
  reasons jsonb not null default '[]'::jsonb
);

alter table public.bill_audits enable row level security;

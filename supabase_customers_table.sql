-- Run this in the Supabase SQL editor (Project > SQL Editor > New query).
-- Mirrors the existing `farmers` table so the same publishable key / RLS
-- setup that already works for farmer registration also works here.

create table if not exists public.customers (
  customer_id   text primary key,
  name          text not null,
  phone         text not null,
  email         text not null unique,
  province      text not null,
  address       text default '',
  password_hash text not null,
  created_at    timestamptz not null default now()
);

-- If your `farmers` table has Row Level Security enabled, do the same here
-- so the anon/publishable key used by the app can insert + select rows.
alter table public.customers enable row level security;

create policy "Allow public insert (registration)"
  on public.customers for insert
  to anon
  with check (true);

create policy "Allow public select (login lookup)"
  on public.customers for select
  to anon
  using (true);

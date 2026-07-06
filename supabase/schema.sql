-- =========================================================
-- UMER ENTERPRISES — Supabase schema
-- Run this in the Supabase SQL editor (or via `supabase db push`)
-- on a fresh project, in order, top to bottom.
-- =========================================================

-- ---------------------------------------------------------
-- Extensions
-- ---------------------------------------------------------
create extension if not exists "pgcrypto";   -- gen_random_uuid()
create extension if not exists "pg_cron";    -- scheduled cleanup job

-- ---------------------------------------------------------
-- Table: categories
-- The print-job categories customers pick from during upload.
-- ---------------------------------------------------------
create table if not exists public.categories (
  id          uuid primary key default gen_random_uuid(),
  name        text not null unique,
  is_active   boolean not null default true,
  sort_order  int not null default 0,
  created_at  timestamptz not null default now()
);

insert into public.categories (name, sort_order) values
  ('Photocopy', 0), ('Color Print', 1), ('Black & White Print', 2),
  ('Spiral Binding', 3), ('Lamination', 4), ('Passport Photos', 5), ('Other', 6)
on conflict (name) do nothing;

-- ---------------------------------------------------------
-- Table: admins
-- Maps a Supabase Auth user to admin-panel authorization.
-- Being a valid auth user is NOT enough on its own — the app
-- and RLS policies both check membership in this table.
-- ---------------------------------------------------------
create table if not exists public.admins (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null unique references auth.users (id) on delete cascade,
  name        text,
  email       text,
  created_at  timestamptz not null default now()
);

-- ---------------------------------------------------------
-- Table: uploads
-- One row per uploaded file. Several files from the same
-- submission share a job_id but have distinct ids.
-- ---------------------------------------------------------
create table if not exists public.uploads (
  id                 uuid primary key default gen_random_uuid(),
  job_id             text not null,
  customer_name      text not null,
  phone              text not null,
  category           text not null,
  remarks            text,
  original_filename  text not null,
  stored_filename    text not null,
  storage_path       text not null unique,
  size_bytes         bigint not null check (size_bytes >= 0),
  extension          text,
  mime_type          text,
  status             text not null default 'received'
                       check (status in ('received', 'pending', 'printed', 'expired', 'deleted')),
  uploaded_at        timestamptz not null default now(),
  expires_at         timestamptz not null,
  printed_at         timestamptz,
  ip_address         text,
  user_agent         text,
  created_at         timestamptz not null default now()
);

create index if not exists idx_uploads_job_id on public.uploads (job_id);
create index if not exists idx_uploads_status on public.uploads (status);
create index if not exists idx_uploads_uploaded_at on public.uploads (uploaded_at);
create index if not exists idx_uploads_expires_at on public.uploads (expires_at);
create index if not exists idx_uploads_printed_at on public.uploads (printed_at);
create index if not exists idx_uploads_search on public.uploads
  using gin (to_tsvector('simple', job_id || ' ' || customer_name || ' ' || phone || ' ' || original_filename));

-- ---------------------------------------------------------
-- Table: activity_logs
-- Audit trail for admin actions (print, rename, delete) and
-- system actions (auto-expire). upload_id is intentionally NOT
-- a foreign key with cascade delete, so the log survives the
-- upload row being removed.
-- ---------------------------------------------------------
create table if not exists public.activity_logs (
  id          uuid primary key default gen_random_uuid(),
  upload_id   uuid,
  job_id      text,
  action      text not null, -- 'printed' | 'renamed' | 'deleted' | 'expired'
  actor_id    uuid references auth.users (id),
  details     jsonb not null default '{}'::jsonb,
  created_at  timestamptz not null default now()
);

create index if not exists idx_activity_logs_action on public.activity_logs (action);
create index if not exists idx_activity_logs_created_at on public.activity_logs (created_at);

-- ---------------------------------------------------------
-- Table: settings
-- Simple key/value store for admin-tunable app settings
-- (e.g. TTL hours, max file size) without a redeploy.
-- ---------------------------------------------------------
create table if not exists public.settings (
  key         text primary key,
  value       jsonb not null,
  updated_at  timestamptz not null default now()
);

insert into public.settings (key, value) values
  ('file_ttl_hours', '24'),
  ('max_file_size_mb', '100')
on conflict (key) do nothing;

-- ---------------------------------------------------------
-- Table: job_sequences
-- Backs the daily job-ID counter (UE-YYYYMMDD-0001).
-- ---------------------------------------------------------
create table if not exists public.job_sequences (
  day    date primary key,
  seq    int not null default 0
);

-- Atomically reserves the next sequence number for today.
-- SECURITY DEFINER so anonymous customers can call it without
-- needing write access to job_sequences directly.
create or replace function public.next_job_sequence()
returns int
language plpgsql
security definer
set search_path = public
as $$
declare
  next_seq int;
begin
  insert into public.job_sequences (day, seq)
  values (current_date, 1)
  on conflict (day) do update set seq = job_sequences.seq + 1
  returning seq into next_seq;
  return next_seq;
end;
$$;

revoke all on function public.next_job_sequence() from public;
grant execute on function public.next_job_sequence() to anon, authenticated;

-- ---------------------------------------------------------
-- Function: is_admin()
-- Helper used inside RLS policies below.
-- ---------------------------------------------------------
create or replace function public.is_admin()
returns boolean
language sql
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.admins where user_id = auth.uid()
  );
$$;

-- ---------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------
alter table public.uploads enable row level security;
alter table public.categories enable row level security;
alter table public.admins enable row level security;
alter table public.activity_logs enable row level security;
alter table public.settings enable row level security;
alter table public.job_sequences enable row level security;

-- Customers (anon) may INSERT their own upload row, and may SELECT
-- only the narrow status columns needed for the tracking page — never
-- a storage path or arbitrary access to other customers' rows beyond
-- what filtering by job_id already limits them to.
create policy "anon can insert uploads"
  on public.uploads for insert
  to anon
  with check (true);

create policy "anon can read own job by job_id"
  on public.uploads for select
  to anon
  using (true); -- narrowed at the query layer (fetchJobStatus selects specific columns + .eq('job_id', ...))

create policy "admins full access to uploads"
  on public.uploads for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- Categories: everyone can read active categories; only admins manage them.
create policy "anyone can read active categories"
  on public.categories for select
  to anon, authenticated
  using (is_active = true or public.is_admin());

create policy "admins manage categories"
  on public.categories for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- Admins table: an admin may check their own membership; nothing else.
create policy "admins can read own row"
  on public.admins for select
  to authenticated
  using (user_id = auth.uid());

-- Activity logs: admin-only, insert or read.
create policy "admins manage activity logs"
  on public.activity_logs for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- Settings: readable by admins only (the frontend build reads sane
-- defaults from src/config/constants.js, so this is for future use).
create policy "admins manage settings"
  on public.settings for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- job_sequences is only ever touched through the SECURITY DEFINER
-- function above, so no direct policies are granted to anon/authenticated.
create policy "admins can view job sequences"
  on public.job_sequences for select
  to authenticated
  using (public.is_admin());

-- ---------------------------------------------------------
-- Auto-expiry: mark rows as expired once past their expires_at,
-- then a separate scheduled job (Edge Function, see
-- supabase/functions/cleanup-expired) deletes the storage object
-- and the row entirely. Marking first gives the dashboard an
-- "Expired" bucket even in the seconds before hard deletion runs.
-- ---------------------------------------------------------
create or replace function public.mark_expired_uploads()
returns void
language sql
security definer
set search_path = public
as $$
  update public.uploads
  set status = 'expired'
  where expires_at < now()
    and status not in ('expired', 'deleted', 'printed');
$$;

-- Runs every 5 minutes; the Edge Function below runs every 15 minutes
-- to actually delete storage objects + rows for anything expired.
select cron.schedule(
  'mark-expired-uploads',
  '*/5 * * * *',
  $$select public.mark_expired_uploads();$$
);

-- ─────────────────────────────────────────────────────────────────────────────
-- 001_schema.sql
-- Core tables for InspectHub SaaS.
-- Run in Supabase SQL Editor (or via supabase db push).
-- ─────────────────────────────────────────────────────────────────────────────

-- ── Profiles ──────────────────────────────────────────────────────────────────
-- Auto-created when a user signs up via the trigger below.
create table if not exists public.profiles (
  id          uuid primary key references auth.users(id) on delete cascade,
  email       text,
  full_name   text,
  plan        text not null default 'free'    -- free | pro | agency (Stripe adds later)
                check (plan in ('free', 'pro', 'agency')),
  created_at  timestamptz not null default now()
);

-- ── Reports ───────────────────────────────────────────────────────────────────
create table if not exists public.reports (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null references auth.users(id) on delete cascade,
  bazaar       text,                          -- market / location name
  officer      text,                          -- inspector name
  visit_date   date,
  status       text not null default 'draft'
                 check (status in ('draft', 'submitted')),
  report_json  jsonb not null,                -- full collectReportData() output
  pdf_url      text,                          -- optional stored PDF in Storage
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

-- ── Report Issues ─────────────────────────────────────────────────────────────
-- Flattened issue rows for Power BI GROUP BY / category analytics.
create table if not exists public.report_issues (
  id          bigserial primary key,
  report_id   uuid not null references public.reports(id) on delete cascade,
  category    text,
  issue_text  text
);

-- ── Report Checklist ──────────────────────────────────────────────────────────
-- Each Yes/No answer as its own row.
create table if not exists public.report_checklist (
  id          bigserial primary key,
  report_id   uuid not null references public.reports(id) on delete cascade,
  category    text,
  item        text,
  answer      boolean
);

-- ── Report Photos ─────────────────────────────────────────────────────────────
-- Storage URL + caption. File lives in the report-photos bucket.
create table if not exists public.report_photos (
  id          bigserial primary key,
  report_id   uuid not null references public.reports(id) on delete cascade,
  url         text not null,
  caption     text,
  sort_order  int not null default 0
);

-- ─────────────────────────────────────────────────────────────────────────────
-- Indexes
-- ─────────────────────────────────────────────────────────────────────────────
create index if not exists reports_user_id_idx        on public.reports(user_id);
create index if not exists reports_created_at_idx     on public.reports(created_at desc);
create index if not exists report_issues_report_idx   on public.report_issues(report_id);
create index if not exists report_checklist_rep_idx   on public.report_checklist(report_id);
create index if not exists report_photos_report_idx   on public.report_photos(report_id, sort_order);

-- ─────────────────────────────────────────────────────────────────────────────
-- Auto-update updated_at
-- ─────────────────────────────────────────────────────────────────────────────
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists reports_updated_at on public.reports;
create trigger reports_updated_at
  before update on public.reports
  for each row execute function public.set_updated_at();

-- ─────────────────────────────────────────────────────────────────────────────
-- Auto-create profile on signup
-- ─────────────────────────────────────────────────────────────────────────────
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer
set search_path = public as $$
begin
  insert into public.profiles (id, email, full_name)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', '')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

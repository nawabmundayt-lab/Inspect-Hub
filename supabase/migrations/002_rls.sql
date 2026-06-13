-- ─────────────────────────────────────────────────────────────────────────────
-- 002_rls.sql
-- Row-Level Security policies — every user sees only their own data.
-- ─────────────────────────────────────────────────────────────────────────────

-- ── Enable RLS ────────────────────────────────────────────────────────────────
alter table public.profiles       enable row level security;
alter table public.reports        enable row level security;
alter table public.report_issues  enable row level security;
alter table public.report_checklist enable row level security;
alter table public.report_photos  enable row level security;

-- ── profiles ──────────────────────────────────────────────────────────────────
drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own" on public.profiles
  for select using (auth.uid() = id);

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own" on public.profiles
  for update using (auth.uid() = id);

-- ── reports ───────────────────────────────────────────────────────────────────
drop policy if exists "reports_select_own" on public.reports;
create policy "reports_select_own" on public.reports
  for select using (auth.uid() = user_id);

drop policy if exists "reports_insert_own" on public.reports;
create policy "reports_insert_own" on public.reports
  for insert with check (auth.uid() = user_id);

drop policy if exists "reports_update_own" on public.reports;
create policy "reports_update_own" on public.reports
  for update using (auth.uid() = user_id);

drop policy if exists "reports_delete_own" on public.reports;
create policy "reports_delete_own" on public.reports
  for delete using (auth.uid() = user_id);

-- ── Helper: check report ownership (used by child tables) ────────────────────
-- Child-table policies verify the parent report belongs to the current user.
create or replace function public.owns_report(p_report_id uuid)
returns boolean language sql security definer stable as $$
  select exists (
    select 1 from public.reports
    where id = p_report_id and user_id = auth.uid()
  );
$$;

-- ── report_issues ─────────────────────────────────────────────────────────────
drop policy if exists "issues_select_own" on public.report_issues;
create policy "issues_select_own" on public.report_issues
  for select using (public.owns_report(report_id));

drop policy if exists "issues_insert_own" on public.report_issues;
create policy "issues_insert_own" on public.report_issues
  for insert with check (public.owns_report(report_id));

drop policy if exists "issues_delete_own" on public.report_issues;
create policy "issues_delete_own" on public.report_issues
  for delete using (public.owns_report(report_id));

-- ── report_checklist ──────────────────────────────────────────────────────────
drop policy if exists "checklist_select_own" on public.report_checklist;
create policy "checklist_select_own" on public.report_checklist
  for select using (public.owns_report(report_id));

drop policy if exists "checklist_insert_own" on public.report_checklist;
create policy "checklist_insert_own" on public.report_checklist
  for insert with check (public.owns_report(report_id));

drop policy if exists "checklist_delete_own" on public.report_checklist;
create policy "checklist_delete_own" on public.report_checklist
  for delete using (public.owns_report(report_id));

-- ── report_photos ─────────────────────────────────────────────────────────────
drop policy if exists "photos_select_own" on public.report_photos;
create policy "photos_select_own" on public.report_photos
  for select using (public.owns_report(report_id));

drop policy if exists "photos_insert_own" on public.report_photos;
create policy "photos_insert_own" on public.report_photos
  for insert with check (public.owns_report(report_id));

drop policy if exists "photos_delete_own" on public.report_photos;
create policy "photos_delete_own" on public.report_photos
  for delete using (public.owns_report(report_id));

-- ─────────────────────────────────────────────────────────────────────────────
-- Storage RLS — users can only access files under their own user_id prefix.
-- Run after creating the buckets in the Supabase dashboard.
-- ─────────────────────────────────────────────────────────────────────────────

-- report-photos bucket
drop policy if exists "photos_bucket_select" on storage.objects;
create policy "photos_bucket_select" on storage.objects
  for select using (
    bucket_id = 'report-photos' and
    auth.uid()::text = (storage.foldername(name))[1]
  );

drop policy if exists "photos_bucket_insert" on storage.objects;
create policy "photos_bucket_insert" on storage.objects
  for insert with check (
    bucket_id = 'report-photos' and
    auth.uid()::text = (storage.foldername(name))[1]
  );

drop policy if exists "photos_bucket_delete" on storage.objects;
create policy "photos_bucket_delete" on storage.objects
  for delete using (
    bucket_id = 'report-photos' and
    auth.uid()::text = (storage.foldername(name))[1]
  );

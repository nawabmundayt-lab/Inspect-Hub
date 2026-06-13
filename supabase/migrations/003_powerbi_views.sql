-- ─────────────────────────────────────────────────────────────────────────────
-- 003_powerbi_views.sql
-- Analytics views consumed by Power BI (via powerbi_ro read-only role).
-- ─────────────────────────────────────────────────────────────────────────────

-- ── Read-only reporting role ──────────────────────────────────────────────────
-- Replace 'CHANGE_ME_STRONG_PASSWORD' with a real password, then run ONCE.
-- Store the password securely — it goes into the Power BI connection string.
do $$
begin
  if not exists (select from pg_roles where rolname = 'powerbi_ro') then
    create role powerbi_ro login password 'CHANGE_ME_STRONG_PASSWORD';
  end if;
end $$;

grant usage on schema public to powerbi_ro;
grant select on all tables in schema public to powerbi_ro;
alter default privileges in schema public grant select on tables to powerbi_ro;

-- ── v_reports: one row per report with owner info ────────────────────────────
create or replace view public.v_reports as
select
  r.id,
  r.user_id,
  p.email                                       as inspector_email,
  p.full_name                                   as inspector_name,
  r.bazaar,
  r.officer,
  r.visit_date,
  r.status,
  r.created_at,
  date_trunc('month', r.created_at)             as report_month,
  to_char(r.created_at, 'YYYY-MM')              as report_month_label
from public.reports r
left join public.profiles p on p.id = r.user_id;

grant select on public.v_reports to powerbi_ro;

-- ── v_issues_by_category: issue count per category per report ────────────────
create or replace view public.v_issues_by_category as
select
  ri.report_id,
  r.bazaar,
  r.visit_date,
  r.officer,
  coalesce(ri.category, 'Uncategorised')        as category,
  count(*)::int                                 as issue_count
from public.report_issues ri
join public.reports r on r.id = ri.report_id
group by ri.report_id, r.bazaar, r.visit_date, r.officer, ri.category;

grant select on public.v_issues_by_category to powerbi_ro;

-- ── v_checklist_compliance: % yes per checklist category per report ───────────
create or replace view public.v_checklist_compliance as
select
  rc.report_id,
  r.bazaar,
  r.visit_date,
  rc.category,
  count(*)                                      as total_items,
  count(*) filter (where rc.answer = true)      as yes_count,
  round(
    100.0 * count(*) filter (where rc.answer = true) / nullif(count(*), 0),
    1
  )                                             as compliance_pct
from public.report_checklist rc
join public.reports r on r.id = rc.report_id
group by rc.report_id, r.bazaar, r.visit_date, rc.category;

grant select on public.v_checklist_compliance to powerbi_ro;

-- ── v_reports_per_inspector: monthly volume per inspector ────────────────────
create or replace view public.v_reports_per_inspector as
select
  p.email                                       as inspector_email,
  p.full_name                                   as inspector_name,
  to_char(date_trunc('month', r.created_at), 'YYYY-MM') as month,
  count(*)::int                                 as report_count
from public.reports r
join public.profiles p on p.id = r.user_id
group by p.email, p.full_name, date_trunc('month', r.created_at);

grant select on public.v_reports_per_inspector to powerbi_ro;

-- ── v_photo_count: photos per report (useful for reporting completeness) ──────
create or replace view public.v_photo_count as
select
  rp.report_id,
  r.bazaar,
  r.visit_date,
  count(*)::int as photo_count
from public.report_photos rp
join public.reports r on r.id = rp.report_id
group by rp.report_id, r.bazaar, r.visit_date;

grant select on public.v_photo_count to powerbi_ro;

# Power BI Connection Guide

Connect Power BI Desktop to the InspectHub Supabase Postgres database to build live dashboards.

## Prerequisites

1. Power BI Desktop installed (free from microsoft.com/powerbi)
2. The `powerbi_ro` role created in Supabase (run migration `003_powerbi_views.sql`)
3. Your Supabase project reference ID (e.g. `abcdefgh` from the project URL)

## Step 1 — Set the password for powerbi_ro

In Supabase SQL Editor, change the placeholder password before using it:

```sql
alter role powerbi_ro with password 'YOUR_STRONG_PASSWORD_HERE';
```

Keep this password somewhere safe — you'll need it below.

## Step 2 — Find your connection details

In Supabase Dashboard → Project Settings → Database:

| Setting | Value |
|---|---|
| Host (Session mode) | `db.<project-ref>.supabase.co` |
| Host (Transaction/Pooler) | `aws-0-<region>.pooler.supabase.com` |
| Port (Session) | `5432` |
| Port (Pooler) | `6543` |
| Database | `postgres` |
| User | `powerbi_ro` |
| Password | the password you set in Step 1 |
| SSL | Required |

**Use the Transaction Pooler (port 6543)** if you schedule automatic refreshes in Power BI Service — it handles concurrent connections better.

## Step 3 — Connect in Power BI Desktop

1. Open Power BI Desktop → **Get Data** → **More…** → search **PostgreSQL** → Connect
2. Enter:
   - **Server**: `aws-0-<region>.pooler.supabase.com:6543`  
     (or `db.<project-ref>.supabase.co:5432` for direct)
   - **Database**: `postgres`
3. Click **OK** → choose **Database** tab → enter:
   - Username: `powerbi_ro`
   - Password: your password
4. In the Navigator, expand `postgres` → `public` → check these views:
   - `v_reports`
   - `v_issues_by_category`
   - `v_checklist_compliance`
   - `v_reports_per_inspector`
   - `v_photo_count`
5. Click **Load** (or **Transform Data** to preview first)

## Step 4 — Build your dashboards

Suggested visualizations:

| Chart | Table | Fields |
|---|---|---|
| Reports per month (bar) | `v_reports` | `report_month_label` + count |
| Top issue categories (bar) | `v_issues_by_category` | `category` + `issue_count` |
| Checklist compliance (gauge) | `v_checklist_compliance` | `category` + `compliance_pct` |
| Inspector activity (table) | `v_reports_per_inspector` | all columns |
| Reports by location (map) | `v_reports` | `bazaar` + count |

## Step 5 — Publish and schedule refresh

1. Power BI Desktop → **Publish** → sign in to Power BI Service
2. In Power BI Service → Workspace → find your dataset → **Settings**
3. Under **Data source credentials** → edit → enter the same `powerbi_ro` password
4. Under **Scheduled refresh** → turn on → set frequency (e.g. daily at 8 AM)

Reports will update automatically without you doing anything.

## Troubleshooting

| Error | Fix |
|---|---|
| `connection refused` | Check host/port; make sure Supabase allows external connections |
| `authentication failed` | Double-check password; username must be `powerbi_ro` (not `postgres`) |
| `SSL required` | In Power BI connector, look for "Advanced options" → set SSL mode to **Require** |
| Views not visible | Make sure `003_powerbi_views.sql` ran successfully; check `grant select` statements |
| Empty data | Confirm there are rows in `reports` table; RLS does not apply to `powerbi_ro` (it's a separate role) |

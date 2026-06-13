# InspectHub SaaS — Setup Guide

## 1. Create a Supabase project

1. Go to supabase.com → New project → name it "inspecthub"
2. After creation, go to **Project Settings → API**
3. Copy:
   - `Project URL` → `NEXT_PUBLIC_SUPABASE_URL`
   - `anon public` key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `service_role` key → `SUPABASE_SERVICE_ROLE_KEY`

## 2. Configure environment

```
cp .env.local.example .env.local
# Fill in the 3 Supabase keys above
# Set NEXT_PUBLIC_SITE_URL=http://localhost:3000 for dev
```

## 3. Run database migrations

In Supabase Dashboard → SQL Editor, run each file in order:

1. `supabase/migrations/001_schema.sql` — tables + triggers
2. `supabase/migrations/002_rls.sql` — Row-Level Security policies
3. `supabase/migrations/003_powerbi_views.sql` — analytics views + read-only role

> **Important in 003:** Change `'CHANGE_ME_STRONG_PASSWORD'` to a real password before running.

## 4. Create Storage buckets

In Supabase Dashboard → Storage → Create bucket:
- Name: `report-photos` · Public: OFF
- Name: `report-pdfs` · Public: OFF

## 5. Enable Authentication

In Supabase Dashboard → Authentication → Providers:
- Enable **Email** (confirm email: optional for dev, recommended for prod)
- Enable **Google** (optional, needs Google OAuth credentials)

## 6. Run locally

```bash
npm run dev
# → http://localhost:3000
```

## 7. Deploy to Vercel

1. Push repo to GitHub
2. vercel.com → Import project → select repo
3. In Vercel → Settings → Environment Variables, add all 4 keys from `.env.local`
   (change `NEXT_PUBLIC_SITE_URL` to your live domain)
4. Deploy

## 8. Connect Power BI

See `docs/powerbi-connection.md` for full instructions.

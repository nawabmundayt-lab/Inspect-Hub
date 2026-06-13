# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## ⚠️ CRITICAL: This is Next.js 16 — not the version in your training data

Next.js 16 has **breaking changes**. Always read `node_modules/next/dist/docs/` before writing unfamiliar APIs. Key differences from Next.js 14/15:

| Feature | Old (14/15) | New (16) |
|---|---|---|
| Route protection file | `middleware.ts` | `proxy.ts` (function named `proxy`) |
| `cookies()` | synchronous | **async** — must `await cookies()` |
| Route handler context | `{ params }` | `ctx: RouteContext<'/path/[id]'>` with `await ctx.params` |

---

## What this project is

**InspectHub SaaS** — a multi-user web product built from a single-file offline HTML inspection tool (`PSBA_Report_Builder_v19_mega.html`, located at `C:\Users\PSBA\Desktop\`). The original tool is embedded **unchanged** in `/public/builder/index.html`; the Next.js app wraps it with auth, cloud save/load, and Power BI-ready analytics.

## Dev commands

```bash
npm run dev      # start dev server (localhost:3000)
npm run build    # production build
npm run lint     # ESLint
```

Node.js must be on PATH. If missing: `$env:Path += ';C:\Program Files\nodejs'` in the current PS session.

## Architecture

```
src/
  app/
    (auth)/           # login, signup — public routes
    (dashboard)/      # protected routes (builder, reports, dashboard)
      builder/        # iframe wrapper for the report builder
      reports/        # saved reports list
      dashboard/      # stats / analytics preview
    api/
      reports/        # GET list, POST upsert (writes jsonb + flat rows)
      reports/[id]/   # GET single, DELETE
      photos/         # POST base64 → Supabase Storage → return URL
    page.tsx          # landing page (public)
  lib/
    supabase/
      client.ts       # browser client (createBrowserClient)
      server.ts       # server client (async, reads cookies) + admin client
proxy.ts              # route protection — redirects unauthenticated users
public/
  builder/
    index.html        # the existing PSBA tool, verbatim + postMessage bridge
supabase/
  migrations/         # SQL: schema, RLS, triggers, Power BI views
docs/
  powerbi-connection.md
```

## Key integration pattern — the postMessage bridge

The existing report tool at `public/builder/index.html` talks to the Next.js app via `postMessage`. The **only edit** to the original tool is a small `<script>` appended at the bottom:

- **Save**: calls `collectReportData()` (`:2792`) → `postMessage({type:'SAVE_REPORT', data}, origin)` to parent
- **Load**: listens for `{type:'LOAD_REPORT', data}` → calls `rebuildReportFromData(data)` (`:~2890`)
- **Photo upload**: intercepts `loadPhotoToSlot()` (`:2535`) — sends base64 to parent → gets back a Storage URL → stores URL (not base64) in the document

The React builder wrapper (`src/app/(dashboard)/builder/page.tsx`) is the parent that:
- renders the `<iframe src="/builder/index.html">`
- listens for `SAVE_REPORT` → POST `/api/reports`
- on report open: GET `/api/reports/[id]` → postMessage `LOAD_REPORT` into iframe

## Database design

Supabase Postgres. **Dual write on every save**:
1. `report_json jsonb` — full builder state for pixel-perfect reload via `rebuildReportFromData`
2. Flat child tables (`report_issues`, `report_checklist`, `report_photos`) — for Power BI `GROUP BY`

RLS is on every table. Each table's policy keys on `user_id = auth.uid()` or "report belongs to this user". This is what makes each visitor see only their own data.

Core tables: `profiles`, `reports`, `report_issues`, `report_checklist`, `report_photos`.

## Supabase client usage

```ts
// In Server Components, Route Handlers, proxy.ts:
import { createClient } from '@/lib/supabase/server'
const supabase = await createClient()   // MUST await — cookies() is async

// In Client Components:
import { createClient } from '@/lib/supabase/client'
const supabase = createClient()         // synchronous, safe in browser
```

`createAdminClient()` (in `server.ts`) bypasses RLS — use only in trusted server code, never for user-scoped queries.

## Power BI connection

Power BI Desktop connects externally via a **read-only Postgres role** (`powerbi_ro`) directly to the Supabase database (`db.<project>.supabase.co`, port 6543 pooler). It reads SQL views prefixed `v_` (e.g. `v_reports`, `v_issues_by_category`, `v_checklist_compliance`). Full instructions in `docs/powerbi-connection.md`.

## Environment variables

Copy `.env.local.example` → `.env.local` and fill in real keys from Supabase Dashboard → Project Settings → API.

| Variable | Used by |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | browser + server clients |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | browser + server clients |
| `SUPABASE_SERVICE_ROLE_KEY` | admin client (server-only) |
| `NEXT_PUBLIC_SITE_URL` | auth redirects |

## Build phases (progress tracker)

- [x] Phase 0 — Next.js scaffold + dependencies
- [x] Phase 1 — Auth: `src/proxy.ts`, login/signup pages, profiles trigger, auth actions
- [x] Phase 2 — DB schema, RLS, triggers (SQL in `supabase/migrations/`)
- [x] Phase 3 — Builder iframe + postMessage bridge + API routes + reports list + dashboard
- [x] Phase 4 — Power BI views + read-only role + `docs/powerbi-connection.md`
- [x] Phase 5 — Landing page + Vercel deploy config + build passing ✓
- [x] Phase 6 — Mobile, UI polish & PWA ✓ — live at https://inspect-hub.vercel.app
- [ ] Phase 7 (later) — Stripe billing (schema already has `profiles.plan`)

## Phase 6 — UI, Mobile & PWA (completed 2026-06-13)

**New packages:** `framer-motion ^12.40.0` · `lucide-react ^1.18.0` · `sonner ^2.0.7`

**PWA files:**
- `public/manifest.json` — theme `#059669`, display `standalone`, 2 app shortcuts
- `public/icons/icon.svg` — emerald IH brand mark
- `src/app/layout.tsx` — added `viewport` export, `theme-color` meta, manifest + apple-touch-icon links

**Global styles (`src/app/globals.css`):**
- Geist Sans font restored (Arial override removed)
- `scroll-behavior: smooth`, `::selection` brand colour, shimmer `@keyframes`

**Component changes:**
| File | What changed |
|------|-------------|
| `src/app/page.tsx` | Full client component — framer-motion hero, stagger feature cards, scroll-triggered sections, animated FAQ, mobile hamburger nav |
| `src/app/(auth)/login/LoginForm.tsx` | Card fade-in, `Loader2` spinner, `AlertCircle` error slide-in |
| `src/app/(auth)/signup/page.tsx` | Same animation pattern + spring-scale success state with `Mail` icon |
| `src/components/dashboard/DashboardNav.tsx` | Mobile hamburger (`Menu`/`X`), `AnimatePresence` slide-down drawer, active link `border-l-4` indicator |
| `src/app/(dashboard)/dashboard/page.tsx` | Icon stat cards (FileText/TrendingUp/Zap), full-width mobile CTA, "View all →" link |
| `src/app/(dashboard)/reports/page.tsx` | `sm:hidden` mobile card grid (coloured left border, full-width action buttons) + desktop table preserved |
| `src/app/(dashboard)/builder/BuilderClient.tsx` | Replaced manual status pill with `sonner` `toast.promise()` + `<Toaster position="bottom-right" richColors closeButton />` |
| `src/components/dashboard/DeleteReportButton.tsx` | `AnimatePresence` width-animate confirm/cancel, `Trash2` icon |
| `src/app/(dashboard)/dashboard/loading.tsx` | New — shimmer skeleton screen |
| `src/app/(dashboard)/reports/loading.tsx` | New — shimmer skeleton (cards mobile / table desktop) |

**GitHub:** https://github.com/nawabmundayt-lab/Inspect-Hub
**Live:** https://inspect-hub.vercel.app

Full plan: `C:\Users\PSBA\.claude\plans\c-users-psba-downloads-inspechub-saas-g-delegated-beaver.md`

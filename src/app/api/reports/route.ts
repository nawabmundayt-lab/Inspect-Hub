import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

// GET /api/reports — list the current user's reports
export async function GET() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data, error } = await supabase
    .from("reports")
    .select("id, bazaar, officer, visit_date, status, created_at, updated_at")
    .eq("user_id", user.id)
    .order("updated_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data);
}

// POST /api/reports — create or update a report + re-derive flat child rows
export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const { id, reportData } = body as {
    id?: string;
    reportData: ReportData;
  };

  // ── Extract top-level metadata from the report JSON ──────────────────────
  const meta = reportData.meta ?? {};
  const bazaar = meta.bazaar ?? "";
  const officer = meta.officer ?? "";
  const visitDate = meta.visitDate || null;

  // ── Upsert the reports row ───────────────────────────────────────────────
  const reportPayload = {
    ...(id ? { id } : {}),
    user_id: user.id,
    bazaar,
    officer,
    visit_date: visitDate,
    report_json: reportData,
    updated_at: new Date().toISOString(),
  };

  const { data: report, error: reportError } = await supabase
    .from("reports")
    .upsert(reportPayload, { onConflict: "id" })
    .select("id")
    .single();

  if (reportError || !report) {
    return NextResponse.json(
      { error: reportError?.message ?? "Failed to save report" },
      { status: 500 },
    );
  }

  const reportId = report.id;

  // ── Re-derive flat child rows (delete + insert) ───────────────────────────
  await Promise.all([
    supabase.from("report_issues").delete().eq("report_id", reportId),
    supabase.from("report_checklist").delete().eq("report_id", reportId),
    supabase.from("report_photos").delete().eq("report_id", reportId),
  ]);

  const pages: ReportPage[] = reportData.pages ?? [];

  const issues: IssueRow[] = [];
  const checklistRows: ChecklistRow[] = [];
  const photoRows: PhotoRow[] = [];

  for (const page of pages) {
    if (page.type === "issue" || page.type === "report") {
      for (const issue of page.issues ?? []) {
        if (issue.text?.trim()) {
          issues.push({
            report_id: reportId,
            category: issue.category ?? null,
            issue_text: issue.text,
          });
        }
      }
    }

    if (page.type === "checklist") {
      for (const item of page.items ?? []) {
        checklistRows.push({
          report_id: reportId,
          category: item.category ?? null,
          item: item.label ?? item.text ?? "",
          answer: item.checked ?? false,
        });
      }
    }

    if (page.type === "photos") {
      for (let i = 0; i < (page.photos ?? []).length; i++) {
        const photo = page.photos![i];
        if (photo.src && !photo.src.startsWith("data:")) {
          // Only store Storage URLs, not base64 blobs
          photoRows.push({
            report_id: reportId,
            url: photo.src,
            caption: photo.caption ?? "",
            sort_order: i,
          });
        }
      }
    }
  }

  const inserts = [];
  if (issues.length) {
    inserts.push(supabase.from("report_issues").insert(issues));
  }
  if (checklistRows.length) {
    inserts.push(supabase.from("report_checklist").insert(checklistRows));
  }
  if (photoRows.length) {
    inserts.push(supabase.from("report_photos").insert(photoRows));
  }

  await Promise.all(inserts);

  return NextResponse.json({ id: reportId });
}

// ── Types (mirrors the builder's collectReportData() output) ─────────────────
interface ReportData {
  version?: string;
  meta?: { bazaar?: string; officer?: string; visitDate?: string };
  pages?: ReportPage[];
}

interface ReportPage {
  type: string;
  issues?: { text: string; category?: string }[];
  items?: { label?: string; text?: string; category?: string; checked?: boolean }[];
  photos?: { src: string; caption?: string }[];
}

interface IssueRow {
  report_id: string;
  category: string | null;
  issue_text: string;
}

interface ChecklistRow {
  report_id: string;
  category: string | null;
  item: string;
  answer: boolean;
}

interface PhotoRow {
  report_id: string;
  url: string;
  caption: string;
  sort_order: number;
}

import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import { FileText, TrendingUp, Zap, Plus, ArrowRight } from "lucide-react";

export default async function DashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, plan")
    .eq("id", user!.id)
    .single();

  const { count: totalReports } = await supabase
    .from("reports")
    .select("*", { count: "exact", head: true })
    .eq("user_id", user!.id);

  const { count: thisMonthReports } = await supabase
    .from("reports")
    .select("*", { count: "exact", head: true })
    .eq("user_id", user!.id)
    .gte(
      "created_at",
      new Date(
        new Date().getFullYear(),
        new Date().getMonth(),
        1,
      ).toISOString(),
    );

  const { data: recentReports } = await supabase
    .from("reports")
    .select("id, bazaar, officer, visit_date, status, created_at")
    .eq("user_id", user!.id)
    .order("created_at", { ascending: false })
    .limit(5);

  const name = profile?.full_name ?? user!.email;
  const planLabel = profile?.plan
    ? profile.plan.charAt(0).toUpperCase() + profile.plan.slice(1)
    : "Free";

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
          Welcome back, {name?.split(" ")[0] ?? "Inspector"} 👋
        </h1>
        <p className="text-sm text-gray-500 mt-1">
          Here&apos;s an overview of your inspection activity.
        </p>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        <div className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between mb-3">
            <p className="text-xs text-gray-500 font-medium uppercase tracking-wide">Total Reports</p>
            <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center">
              <FileText size={15} className="text-blue-600" />
            </div>
          </div>
          <p className="text-3xl font-bold text-gray-900">{totalReports ?? 0}</p>
        </div>

        <div className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between mb-3">
            <p className="text-xs text-gray-500 font-medium uppercase tracking-wide">This Month</p>
            <div className="w-8 h-8 rounded-lg bg-emerald-50 flex items-center justify-center">
              <TrendingUp size={15} className="text-emerald-600" />
            </div>
          </div>
          <p className="text-3xl font-bold text-gray-900">{thisMonthReports ?? 0}</p>
        </div>

        <div className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between mb-3">
            <p className="text-xs text-gray-500 font-medium uppercase tracking-wide">Plan</p>
            <div className="w-8 h-8 rounded-lg bg-amber-50 flex items-center justify-center">
              <Zap size={15} className="text-amber-500" />
            </div>
          </div>
          <p className="text-3xl font-bold text-emerald-600">{planLabel}</p>
        </div>
      </div>

      {/* Quick action */}
      <div className="mb-8">
        <Link
          href="/builder"
          className="inline-flex items-center gap-2 px-6 py-3 bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white font-semibold rounded-xl text-sm transition-colors shadow-sm hover:shadow-md w-full sm:w-auto justify-center sm:justify-start"
        >
          <Plus size={16} />
          Create New Report
        </Link>
      </div>

      {/* Recent reports */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-semibold text-gray-900">Recent Reports</h2>
          {recentReports && recentReports.length > 0 && (
            <Link
              href="/reports"
              className="text-xs text-emerald-600 hover:text-emerald-700 font-medium flex items-center gap-1"
            >
              View all <ArrowRight size={12} />
            </Link>
          )}
        </div>

        {!recentReports?.length ? (
          <div className="bg-white border border-gray-200 rounded-2xl p-10 text-center">
            <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-3">
              <FileText size={20} className="text-gray-400" />
            </div>
            <p className="text-gray-500 text-sm mb-3">No reports yet. Start your first inspection!</p>
            <Link
              href="/builder"
              className="inline-flex items-center gap-1.5 text-sm text-emerald-600 hover:text-emerald-700 font-medium"
            >
              <Plus size={14} />
              Create your first report
            </Link>
          </div>
        ) : (
          <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden shadow-sm">
            {recentReports.map((r, i) => (
              <div
                key={r.id}
                className={`flex items-center justify-between px-5 py-4 hover:bg-gray-50 transition-colors ${
                  i !== recentReports.length - 1 ? "border-b border-gray-100" : ""
                }`}
              >
                <div className="flex-1 min-w-0 mr-4">
                  <p className="text-sm font-medium text-gray-900 truncate">
                    {r.bazaar || "Untitled Report"}
                  </p>
                  <p className="text-xs text-gray-400 mt-0.5 truncate">
                    {[r.officer, r.visit_date].filter(Boolean).join(" · ") || "No details"}
                  </p>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <span
                    className={`text-xs font-medium px-2.5 py-1 rounded-full ${
                      r.status === "submitted"
                        ? "bg-emerald-100 text-emerald-700"
                        : "bg-gray-100 text-gray-500"
                    }`}
                  >
                    {r.status}
                  </span>
                  <Link
                    href={`/builder?id=${r.id}`}
                    className="text-xs text-emerald-600 hover:text-emerald-700 font-medium"
                  >
                    Open
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

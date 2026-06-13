import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import DeleteReportButton from "@/components/dashboard/DeleteReportButton";
import { FileText, Plus, Calendar, User, MapPin } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function ReportsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: reports } = await supabase
    .from("reports")
    .select("id, bazaar, officer, visit_date, status, created_at, updated_at")
    .eq("user_id", user!.id)
    .order("updated_at", { ascending: false });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">My Reports</h1>
          <p className="text-sm text-gray-500 mt-0.5">
            {reports?.length ?? 0} report{reports?.length !== 1 ? "s" : ""} saved
          </p>
        </div>
        <Link
          href="/builder"
          className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-lg text-sm transition-colors flex items-center gap-1.5"
        >
          <Plus size={14} />
          New Report
        </Link>
      </div>

      {!reports?.length ? (
        <div className="bg-white border border-gray-200 rounded-2xl p-16 text-center">
          <div className="w-14 h-14 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-4">
            <FileText size={24} className="text-gray-400" />
          </div>
          <p className="text-gray-500 font-medium mb-1">No reports yet</p>
          <p className="text-gray-400 text-sm mb-4">Start your first inspection report.</p>
          <Link
            href="/builder"
            className="inline-flex items-center gap-1.5 text-sm text-emerald-600 hover:text-emerald-700 font-medium"
          >
            <Plus size={14} />
            Create your first report
          </Link>
        </div>
      ) : (
        <>
          {/* Mobile card view (hidden on sm+) */}
          <div className="sm:hidden space-y-3">
            {reports.map((r) => (
              <div
                key={r.id}
                className={`bg-white rounded-2xl border-l-4 border border-gray-200 p-4 shadow-sm ${
                  r.status === "submitted" ? "border-l-emerald-500" : "border-l-gray-300"
                }`}
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-gray-900 truncate">
                      {r.bazaar || <span className="text-gray-400 italic font-normal">Untitled Report</span>}
                    </p>
                    <span
                      className={`inline-block mt-1 text-xs font-medium px-2 py-0.5 rounded-full ${
                        r.status === "submitted"
                          ? "bg-emerald-100 text-emerald-700"
                          : "bg-gray-100 text-gray-500"
                      }`}
                    >
                      {r.status}
                    </span>
                  </div>
                </div>
                <div className="space-y-1 text-xs text-gray-500 mb-4">
                  {r.officer && (
                    <div className="flex items-center gap-1.5">
                      <User size={11} className="text-gray-400" />
                      {r.officer}
                    </div>
                  )}
                  {r.visit_date && (
                    <div className="flex items-center gap-1.5">
                      <Calendar size={11} className="text-gray-400" />
                      {r.visit_date}
                    </div>
                  )}
                  {r.bazaar && (
                    <div className="flex items-center gap-1.5">
                      <MapPin size={11} className="text-gray-400" />
                      {r.bazaar}
                    </div>
                  )}
                </div>
                <div className="flex gap-2 pt-3 border-t border-gray-100">
                  <Link
                    href={`/builder?id=${r.id}`}
                    className="flex-1 text-center py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-lg transition-colors"
                  >
                    Open Report
                  </Link>
                  <div className="flex-1 flex items-center justify-center">
                    <DeleteReportButton reportId={r.id} />
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Desktop table view (hidden on mobile) */}
          <div className="hidden sm:block bg-white border border-gray-200 rounded-2xl overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="text-left px-5 py-3 font-medium text-gray-500 text-xs uppercase tracking-wide">
                    Location
                  </th>
                  <th className="text-left px-5 py-3 font-medium text-gray-500 text-xs uppercase tracking-wide hidden md:table-cell">
                    Inspector
                  </th>
                  <th className="text-left px-5 py-3 font-medium text-gray-500 text-xs uppercase tracking-wide hidden lg:table-cell">
                    Visit Date
                  </th>
                  <th className="text-left px-5 py-3 font-medium text-gray-500 text-xs uppercase tracking-wide">
                    Status
                  </th>
                  <th className="text-left px-5 py-3 font-medium text-gray-500 text-xs uppercase tracking-wide hidden xl:table-cell">
                    Last Updated
                  </th>
                  <th className="px-5 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {reports.map((r) => (
                  <tr key={r.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-5 py-3.5 font-medium text-gray-900">
                      {r.bazaar || (
                        <span className="text-gray-400 italic font-normal">Untitled</span>
                      )}
                    </td>
                    <td className="px-5 py-3.5 text-gray-600 hidden md:table-cell">
                      {r.officer || "—"}
                    </td>
                    <td className="px-5 py-3.5 text-gray-600 hidden lg:table-cell">
                      {r.visit_date ?? "—"}
                    </td>
                    <td className="px-5 py-3.5">
                      <span
                        className={`inline-block text-xs font-medium px-2.5 py-1 rounded-full ${
                          r.status === "submitted"
                            ? "bg-emerald-100 text-emerald-700"
                            : "bg-gray-100 text-gray-500"
                        }`}
                      >
                        {r.status}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-gray-400 text-xs hidden xl:table-cell">
                      {new Date(r.updated_at).toLocaleDateString()}
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-4 justify-end">
                        <Link
                          href={`/builder?id=${r.id}`}
                          className="text-xs text-emerald-600 hover:text-emerald-700 font-medium"
                        >
                          Open
                        </Link>
                        <DeleteReportButton reportId={r.id} />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}

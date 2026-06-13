export default function ReportsLoading() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 animate-pulse">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <div className="skeleton h-8 w-32 mb-2" />
          <div className="skeleton h-4 w-24" />
        </div>
        <div className="skeleton h-9 w-28 rounded-lg" />
      </div>

      {/* Mobile card skeletons */}
      <div className="sm:hidden space-y-3">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="bg-white rounded-2xl border border-gray-200 p-4">
            <div className="skeleton h-5 w-48 mb-2" />
            <div className="skeleton h-4 w-20 rounded-full mb-3" />
            <div className="space-y-2 mb-4">
              <div className="skeleton h-3 w-36" />
              <div className="skeleton h-3 w-28" />
            </div>
            <div className="skeleton h-9 w-full rounded-lg" />
          </div>
        ))}
      </div>

      {/* Desktop table skeleton */}
      <div className="hidden sm:block bg-white border border-gray-200 rounded-2xl overflow-hidden">
        <div className="bg-gray-50 border-b border-gray-200 px-5 py-3 flex gap-8">
          {["Location", "Inspector", "Status", "Actions"].map((h) => (
            <div key={h} className="skeleton h-3 w-16" />
          ))}
        </div>
        {[1, 2, 3, 4, 5].map((i) => (
          <div
            key={i}
            className="flex items-center gap-8 px-5 py-4 border-b border-gray-100 last:border-0"
          >
            <div className="skeleton h-4 w-40" />
            <div className="skeleton h-4 w-28" />
            <div className="skeleton h-5 w-16 rounded-full" />
            <div className="skeleton h-4 w-12 ml-auto" />
          </div>
        ))}
      </div>
    </div>
  );
}

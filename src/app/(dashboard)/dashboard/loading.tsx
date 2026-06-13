export default function DashboardLoading() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 animate-pulse">
      {/* Header skeleton */}
      <div className="mb-8">
        <div className="skeleton h-8 w-56 mb-2" />
        <div className="skeleton h-4 w-64" />
      </div>

      {/* Stats skeleton */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        {[1, 2, 3].map((i) => (
          <div key={i} className="bg-white border border-gray-200 rounded-2xl p-5">
            <div className="flex items-center justify-between mb-3">
              <div className="skeleton h-3 w-24" />
              <div className="skeleton w-8 h-8 rounded-lg" />
            </div>
            <div className="skeleton h-8 w-16" />
          </div>
        ))}
      </div>

      {/* Quick action skeleton */}
      <div className="mb-8">
        <div className="skeleton h-11 w-48 rounded-xl" />
      </div>

      {/* Recent reports skeleton */}
      <div>
        <div className="skeleton h-5 w-36 mb-4" />
        <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="flex items-center justify-between px-5 py-4 border-b border-gray-100 last:border-0"
            >
              <div>
                <div className="skeleton h-4 w-40 mb-2" />
                <div className="skeleton h-3 w-28" />
              </div>
              <div className="skeleton h-6 w-16 rounded-full" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

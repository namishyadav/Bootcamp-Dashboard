/** Animated shimmer block */
function Shimmer({ className = '' }) {
  return (
    <div className={`animate-pulse bg-slate-100 rounded ${className}`} />
  )
}

/** Skeleton for a single KPI StatCard */
export function SkeletonCard() {
  return (
    <div className="stat-card flex flex-col gap-4">
      <div className="flex items-start justify-between">
        <Shimmer className="w-10 h-10 rounded-xl" />
        <Shimmer className="w-14 h-5 rounded-full" />
      </div>
      <div className="space-y-2">
        <Shimmer className="w-24 h-3" />
        <Shimmer className="w-32 h-7" />
        <Shimmer className="w-20 h-3" />
      </div>
    </div>
  )
}

/** Grid of N skeleton cards */
export function SkeletonCardGrid({ count = 4 }) {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {Array.from({ length: count }).map((_, i) => (
        <SkeletonCard key={i} />
      ))}
    </div>
  )
}

/** Skeleton for a chart card */
export function SkeletonChart({ height = 260 }) {
  return (
    <div className="bg-surface-card border border-surface-border rounded-2xl shadow-card p-5">
      <div className="flex items-start justify-between mb-4">
        <div className="space-y-1.5">
          <Shimmer className="w-36 h-4" />
          <Shimmer className="w-24 h-3" />
        </div>
      </div>
      <Shimmer className="w-full rounded-xl" style={{ height }} />
    </div>
  )
}

/** Skeleton for a data table */
export function SkeletonTable({ rows = 8, cols = 5 }) {
  return (
    <div className="bg-surface-card border border-surface-border rounded-2xl shadow-card overflow-hidden">
      {/* Header */}
      <div className="px-5 py-4 border-b border-surface-border">
        <Shimmer className="w-32 h-4" />
        <Shimmer className="w-20 h-3 mt-2" />
      </div>
      {/* Table rows */}
      <div className="divide-y divide-surface-border">
        {Array.from({ length: rows }).map((_, r) => (
          <div key={r} className="flex items-center gap-4 px-5 py-3">
            {Array.from({ length: cols }).map((_, c) => (
              <Shimmer
                key={c}
                className="h-3 flex-1"
                style={{ maxWidth: c === 0 ? 60 : c === 1 ? 140 : 80 }}
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}

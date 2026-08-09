import { TrendingUp, TrendingDown, Minus } from 'lucide-react'

/**
 * StatCard
 * Props:
 *  - title       string
 *  - value       string | number
 *  - icon        ReactNode
 *  - iconBg      tailwind bg class string   e.g. "bg-brand-600/20"
 *  - iconColor   tailwind text class string e.g. "text-brand-400"
 *  - trend       number | null  (percentage change, positive = up)
 *  - subtitle    string | null
 *  - prefix      string         e.g. "$"
 *  - suffix      string         e.g. "%"
 */
export default function StatCard({
  title,
  value,
  icon,
  iconBg      = 'bg-brand-600/20',
  iconColor   = 'text-brand-400',
  trend       = null,
  subtitle    = null,
  prefix      = '',
  suffix      = '',
}) {
  const trendPositive = trend > 0
  const trendNeutral  = trend === 0 || trend === null

  return (
    <div className="stat-card flex flex-col gap-4">
      {/* Top row: icon + trend */}
      <div className="flex items-start justify-between">
        <div className={`p-2.5 rounded-xl ${iconBg}`}>
          <span className={`${iconColor} block [&>svg]:w-5 [&>svg]:h-5`}>
            {icon}
          </span>
        </div>

        {trend !== null && (
          <span
            className={`flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-full
              ${trendNeutral
                ? 'text-slate-600 bg-slate-100'
                : trendPositive
                  ? 'text-emerald-600 bg-emerald-100'
                  : 'text-rose-600 bg-rose-100'
              }`}
          >
            {trendNeutral
              ? <Minus className="w-3 h-3" />
              : trendPositive
                ? <TrendingUp  className="w-3 h-3" />
                : <TrendingDown className="w-3 h-3" />
            }
            {!trendNeutral && `${Math.abs(trend)}%`}
          </span>
        )}
      </div>

      {/* Value */}
      <div>
        <p className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-1">
          {title}
        </p>
        <p className="text-2xl font-bold text-slate-950 tabular-nums">
          {prefix}{typeof value === 'number' ? value.toLocaleString() : value}{suffix}
        </p>
        {subtitle && (
          <p className="text-xs text-slate-500 mt-1">{subtitle}</p>
        )}
      </div>
    </div>
  )
}

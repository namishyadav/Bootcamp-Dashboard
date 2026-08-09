import { TrendingUp, TrendingDown, Minus } from 'lucide-react'

/**
 * KpiCard — period-comparison stat card.
 * Shows current value, previous value, and % change.
 *
 * Props:
 *  title        string
 *  current      number
 *  previous     number | null    — if null, no comparison shown
 *  change       number | null    — pre-calculated % (from backend)
 *  format       'number'|'currency'|'percent'
 *  icon         ReactNode
 *  iconBg       tailwind class
 *  iconColor    tailwind class
 *  loading      bool
 */
function fmt(value, format) {
  if (value == null) return '—'
  switch (format) {
    case 'currency':
      return `$${Number(value).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
    case 'percent':
      return `${Number(value).toFixed(1)}%`
    default:
      return Number(value).toLocaleString()
  }
}

export default function KpiCard({
  title,
  current,
  previous   = null,
  change     = null,
  format     = 'number',
  icon,
  iconBg     = 'bg-brand-600/20',
  iconColor  = 'text-brand-400',
  subtitle   = null,
}) {
  const hasChange    = change !== null && previous !== null
  const isPositive   = change > 0
  const isNeutral    = change === 0

  return (
    <div className="stat-card flex flex-col gap-3">
      {/* Icon row */}
      <div className="flex items-start justify-between">
        <div className={`p-2.5 rounded-xl ${iconBg}`}>
          <span className={`${iconColor} block [&>svg]:w-5 [&>svg]:h-5`}>{icon}</span>
        </div>

        {hasChange && (
          <span className={`flex items-center gap-1 text-xs font-semibold px-2 py-1 rounded-full
            ${isNeutral
              ? 'text-slate-600 bg-slate-100'
              : isPositive
                ? 'text-emerald-600 bg-emerald-100'
                : 'text-rose-600 bg-rose-100'
            }`}>
            {isNeutral
              ? <Minus className="w-3 h-3" />
              : isPositive
                ? <TrendingUp  className="w-3 h-3" />
                : <TrendingDown className="w-3 h-3" />
            }
            {!isNeutral && `${Math.abs(change)}%`}
          </span>
        )}
      </div>

      {/* Values */}
      <div>
        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">{title}</p>
        <p className="text-2xl font-bold text-slate-950 tabular-nums leading-tight">
          {fmt(current, format)}
        </p>
        {hasChange && previous !== null && (
          <p className="text-xs text-slate-500 mt-1">
            vs {fmt(previous, format)} prior period
          </p>
        )}
        {subtitle && !hasChange && (
          <p className="text-xs text-slate-500 mt-1">{subtitle}</p>
        )}
      </div>
    </div>
  )
}

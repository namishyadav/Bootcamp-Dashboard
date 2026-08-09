/**
 * ChartCard — wrapper for any chart with a consistent header/footer style.
 * Props:
 *  - title     string
 *  - subtitle  string | null
 *  - children  ReactNode (the actual Recharts component)
 *  - className string    extra classes
 *  - action    ReactNode optional top-right element
 */
export default function ChartCard({ title, subtitle, children, className = '', action }) {
  return (
    <div className={`bg-white border border-surface-border rounded-2xl shadow-card ${className}`}>
      <div className="flex items-start justify-between px-5 pt-5 pb-4">
        <div>
          <h3 className="section-title">{title}</h3>
          {subtitle && <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>}
        </div>
        {action && <div>{action}</div>}
      </div>
      <div className="px-2 pb-5">
        {children}
      </div>
    </div>
  )
}

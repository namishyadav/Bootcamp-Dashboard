import { useLocation } from 'react-router-dom'
import { RefreshCw, CalendarDays, RotateCcw } from 'lucide-react'
import { useFilters } from '../../context/FilterContext'
import { useApi } from '../../hooks/useApi'
import { MobileMenuButton } from './Sidebar'

const TITLES = {
  '/': { title: 'Overview', subtitle: 'Business intelligence at a glance' },
  '/orders': { title: 'Orders', subtitle: 'Transaction records & revenue' },
  '/products': { title: 'Products', subtitle: 'Product catalogue & performance' },
  '/users': { title: 'Users', subtitle: 'Registered accounts & activity' },
  '/destinations': { title: 'Destinations', subtitle: 'Coverage & destination analytics' },
}

function todayFormatted() {
  return new Date().toLocaleDateString('en-US', {
    weekday: 'short', year: 'numeric', month: 'short', day: 'numeric',
  })
}

export default function Topbar({ onRefresh, loading = false, onMobileMenuOpen, lastUpdated }) {
  const { pathname } = useLocation()
  const meta = TITLES[pathname] || { title: pathname.slice(1) || 'Dashboard', subtitle: '' }
  const { data: health, loading: healthLoading } = useApi('/api/health')

  const {
    period, setPeriod,
    startDate, setStartDate,
    endDate, setEndDate,
    PRESETS, isCustom, resetFilters,
  } = useFilters()

  function handlePreset(val) {
    setPeriod(val)
    if (val === 'all') {
      setStartDate('2026-01-01')
      setEndDate('2026-06-15')
      return
    }
    if (val !== 'custom') {
      setStartDate('')
      setEndDate('')
    }
  }

  const connectionState = healthLoading
    ? 'Checking…'
    : health?.status === 'ok'
      ? 'Connected'
      : 'Offline'

  const selectedLabel = period === 'all'
    ? 'All available data'
    : period === 'custom'
      ? `${startDate || 'Start'} → ${endDate || 'End'}`
      : PRESETS.find((preset) => preset.value === period)?.label || 'Custom range'

  return (
    <header className="shrink-0 border-b border-surface-border bg-white shadow-sm">
      <div className="flex flex-col gap-3 px-4 py-4 sm:px-6 sm:py-5 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-start gap-3 min-w-0">
          <MobileMenuButton onClick={onMobileMenuOpen} />
          <div className="min-w-0">
            <h1 className="page-title truncate">{meta.title}</h1>
            {meta.subtitle && (
              <p className="text-sm text-slate-500 mt-1 truncate">{meta.subtitle}</p>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <span className="hidden sm:inline-flex items-center gap-2 rounded-full border border-surface-border bg-slate-50 px-3 py-2 text-sm text-slate-600">
            <CalendarDays className="w-4 h-4" />
            {todayFormatted()}
          </span>
          <span className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm font-medium text-emerald-700">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            {connectionState}
          </span>
          {onRefresh && (
            <button
              onClick={onRefresh}
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-xl border border-surface-border bg-slate-50 px-3 py-2 text-sm font-medium text-slate-700 hover:border-brand-500 hover:text-slate-950 transition-colors duration-150 disabled:opacity-50 disabled:cursor-not-allowed"
              aria-label="Refresh data"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </button>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 px-4 pb-4 sm:px-6 sm:pb-5 border-t border-surface-border/60">
        <div className="inline-flex items-center gap-2 rounded-full border border-surface-border bg-slate-50 px-3 py-2 text-sm text-slate-600">
          <CalendarDays className="w-4 h-4" />
          <span>{period === 'all' ? 'All available data' : selectedLabel}</span>
        </div>
        <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-surface-border bg-slate-50 p-1">
          {PRESETS.map((preset) => (
            <button
              key={preset.value}
              onClick={() => handlePreset(preset.value)}
              className={`rounded-md px-3 py-2 text-xs font-semibold transition-colors duration-150 ${period === preset.value ? 'bg-brand-500 text-white shadow-sm' : 'text-slate-500 hover:text-slate-950 hover:bg-white'}`}
            >
              {preset.label}
            </button>
          ))}
        </div>

        {isCustom && (
          <div className="flex items-center gap-2">
            <input
              type="date"
              value={startDate}
              onChange={(event) => setStartDate(event.target.value)}
              className="px-2.5 py-1 text-xs bg-surface border border-surface-border rounded-lg text-slate-700 focus:outline-none focus:border-brand-600/50 focus:ring-1 focus:ring-brand-600/30 transition-colors"
              aria-label="Start date"
            />
            <span className="text-slate-600 text-xs">to</span>
            <input
              type="date"
              value={endDate}
              onChange={(event) => setEndDate(event.target.value)}
              className="px-2.5 py-1 text-xs bg-surface border border-surface-border rounded-lg text-slate-700 focus:outline-none focus:border-brand-600/50 focus:ring-1 focus:ring-brand-600/30 transition-colors"
              aria-label="End date"
            />
          </div>
        )}

        <span className="ml-1 inline-flex items-center gap-2 rounded-full border border-surface-border bg-surface-card px-2.5 py-1 text-[11px] font-medium text-slate-400">
          <span className="h-1.5 w-1.5 rounded-full bg-brand-400" />
          {selectedLabel}
        </span>

        {(period !== 'all' || startDate !== '2026-01-01' || endDate !== '2026-06-15') && (
          <button
            onClick={resetFilters}
            className="flex items-center gap-1 px-2 py-1 text-xs text-slate-500 hover:text-slate-300 transition-colors rounded"
            aria-label="Reset filters"
          >
            <RotateCcw className="w-3 h-3" />
            Reset
          </button>
        )}

        {lastUpdated && (
          <span className="ml-auto text-[11px] text-slate-500">Updated {lastUpdated.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}</span>
        )}
      </div>
    </header>
  )
}

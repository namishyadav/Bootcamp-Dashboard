import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { RefreshCw, CalendarDays, RotateCcw } from 'lucide-react'
import {
  useFilters,
  validateCustomRange,
  DEFAULT_START,
  DEFAULT_END,
} from '../../context/FilterContext'
import { useConnection } from '../../context/ConnectionContext'
import { MobileMenuButton } from './Sidebar'

const TITLES = {
  '/': { title: 'Overview', subtitle: 'Business intelligence at a glance' },
  '/orders': { title: 'Orders', subtitle: 'Transaction records & revenue' },
  '/products': { title: 'Products', subtitle: 'Product catalogue & performance' },
  '/users': { title: 'Users', subtitle: 'Registered accounts & activity' },
  '/destinations': { title: 'Destinations', subtitle: 'Coverage & destination analytics' },
}

const CONNECTION_STYLES = {
  connecting: {
    wrapper: 'border-amber-200 bg-amber-50 text-amber-700',
    dot: 'bg-amber-500',
    label: 'Connecting…',
  },
  connected: {
    wrapper: 'border-emerald-200 bg-emerald-50 text-emerald-700',
    dot: 'bg-emerald-500',
    label: 'Connected',
  },
  offline: {
    wrapper: 'border-rose-200 bg-rose-50 text-rose-700',
    dot: 'bg-rose-500',
    label: 'Offline',
  },
}

function todayFormatted() {
  return new Date().toLocaleDateString('en-US', {
    weekday: 'short', year: 'numeric', month: 'short', day: 'numeric',
  })
}

export default function Topbar({ onRefresh, loading = false, onMobileMenuOpen, lastUpdated }) {
  const { pathname } = useLocation()
  const meta = TITLES[pathname] || { title: pathname.slice(1) || 'Dashboard', subtitle: '' }
  const { status, bumpRefresh } = useConnection()

  const {
    period,
    startDate,
    endDate,
    PRESETS,
    isCustom,
    resetFilters,
    selectPreset,
    applyCustomRange,
  } = useFilters()

  const [draftStart, setDraftStart] = useState(startDate || DEFAULT_START)
  const [draftEnd, setDraftEnd] = useState(endDate || DEFAULT_END)
  const [customError, setCustomError] = useState('')

  useEffect(() => {
    if (isCustom) {
      setDraftStart(startDate || DEFAULT_START)
      setDraftEnd(endDate || DEFAULT_END)
    }
  }, [isCustom, startDate, endDate])

  function handlePreset(val) {
    setCustomError('')
    selectPreset(val)
    if (val === 'custom') {
      setDraftStart(startDate || DEFAULT_START)
      setDraftEnd(endDate || DEFAULT_END)
    }
  }

  function handleApplyCustom() {
    const validationError = validateCustomRange(draftStart, draftEnd)
    if (validationError) {
      setCustomError(validationError)
      return
    }
    setCustomError('')
    applyCustomRange(draftStart, draftEnd)
  }

  function handleReset() {
    setCustomError('')
    resetFilters()
    setDraftStart(DEFAULT_START)
    setDraftEnd(DEFAULT_END)
    bumpRefresh?.()
  }

  const connection = CONNECTION_STYLES[status] || CONNECTION_STYLES.offline

  return (
    <header className="shrink-0 border-b border-surface-border bg-white shadow-sm">
      <div className="flex flex-col gap-3 px-4 py-4 sm:px-6 sm:py-5 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex min-w-0 items-start gap-3">
          <MobileMenuButton onClick={onMobileMenuOpen} />
          <div className="min-w-0">
            <h1 className="page-title truncate">{meta.title}</h1>
            {meta.subtitle && (
              <p className="mt-1 truncate text-sm text-slate-500">{meta.subtitle}</p>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-2 rounded-full border border-surface-border bg-slate-50 px-3 py-2 text-sm text-slate-600">
            <CalendarDays className="h-4 w-4" />
            {todayFormatted()}
          </span>
          <span className={`inline-flex items-center gap-2 rounded-full border px-3 py-2 text-sm font-medium ${connection.wrapper}`}>
            <span className={`h-2 w-2 rounded-full ${connection.dot}`} />
            {connection.label}
          </span>
          {onRefresh && (
            <button
              onClick={onRefresh}
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-xl border border-surface-border bg-slate-50 px-3 py-2 text-sm font-medium text-slate-700 transition-colors duration-150 hover:border-brand-500 hover:text-slate-950 disabled:cursor-not-allowed disabled:opacity-50"
              aria-label="Refresh data"
            >
              <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </button>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 border-t border-surface-border/60 px-4 pb-4 sm:px-6 sm:pb-5">
        <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-surface-border bg-slate-50 p-1">
          {PRESETS.map((preset) => (
            <button
              key={preset.value}
              type="button"
              onClick={() => handlePreset(preset.value)}
              className={`rounded-md px-3 py-2 text-xs font-semibold transition-colors duration-150 ${period === preset.value ? 'bg-brand-500 text-white shadow-sm' : 'border border-transparent text-slate-500 hover:bg-white hover:text-slate-950'}`}
            >
              {preset.label}
            </button>
          ))}
        </div>

        {isCustom && (
          <div className="flex flex-wrap items-center gap-2">
            <label className="flex items-center gap-1.5 text-xs text-slate-600">
              <span>Start</span>
              <input
                type="date"
                value={draftStart}
                onChange={(event) => {
                  setDraftStart(event.target.value)
                  setCustomError('')
                }}
                className="rounded-lg border border-surface-border bg-white px-2.5 py-1 text-xs text-slate-700 transition-colors focus:border-brand-600/50 focus:outline-none focus:ring-1 focus:ring-brand-600/30"
                aria-label="Start date"
              />
            </label>
            <label className="flex items-center gap-1.5 text-xs text-slate-600">
              <span>End</span>
              <input
                type="date"
                value={draftEnd}
                onChange={(event) => {
                  setDraftEnd(event.target.value)
                  setCustomError('')
                }}
                className="rounded-lg border border-surface-border bg-white px-2.5 py-1 text-xs text-slate-700 transition-colors focus:border-brand-600/50 focus:outline-none focus:ring-1 focus:ring-brand-600/30"
                aria-label="End date"
              />
            </label>
            <button
              type="button"
              onClick={handleApplyCustom}
              className="rounded-lg bg-brand-500 px-3 py-1.5 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-brand-600"
            >
              Apply
            </button>
            {customError && (
              <span className="text-xs text-rose-600">{customError}</span>
            )}
          </div>
        )}

        {(period !== 'all' || startDate !== DEFAULT_START || endDate !== DEFAULT_END) && (
          <button
            type="button"
            onClick={handleReset}
            className="flex items-center gap-1 rounded px-2 py-1 text-xs text-slate-500 transition-colors hover:text-slate-700"
            aria-label="Reset filters"
          >
            <RotateCcw className="h-3 w-3" />
            Reset
          </button>
        )}

        {lastUpdated && (
          <span className="ml-auto text-[11px] text-slate-500">
            Updated {lastUpdated.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}
          </span>
        )}
      </div>
    </header>
  )
}

import { createContext, useContext, useState, useCallback } from 'react'

/**
 * Global filter state shared across all dashboard pages.
 * The dashboard defaults to the full available range for the current dataset.
 */

export const DEFAULT_START = '2026-01-01'
export const DEFAULT_END = '2026-06-15'
export const MAX_RANGE_DAYS = 730

export const PRESETS = [
  { value: 'all',        label: 'All available data' },
  { value: '7d',         label: 'Last 7 days' },
  { value: '30d',        label: 'Last 30 days' },
  { value: 'month',      label: 'This month' },
  { value: 'prev_month', label: 'Previous month' },
  { value: 'custom',     label: 'Custom range' },
]

const FilterContext = createContext(null)

export function validateCustomRange(startDate, endDate) {
  if (!startDate || !endDate) {
    return 'Start date and end date are required.'
  }

  const start = new Date(startDate)
  const end = new Date(endDate)
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
    return 'Enter valid dates.'
  }
  if (start > end) {
    return 'End date must be on or after the start date.'
  }

  const diffDays = (end - start) / (1000 * 60 * 60 * 24)
  if (diffDays > MAX_RANGE_DAYS) {
    return `Date range cannot exceed ${MAX_RANGE_DAYS} days.`
  }

  return null
}

export function FilterProvider({ children }) {
  const [period, setPeriod] = useState('all')
  const [startDate, setStartDate] = useState(DEFAULT_START)
  const [endDate, setEndDate] = useState(DEFAULT_END)
  const [customReady, setCustomReady] = useState(false)

  const filterParams = useCallback(() => {
    if (period === 'all') {
      return { startDate: DEFAULT_START, endDate: DEFAULT_END }
    }
    if (period === 'custom') {
      if (!customReady || !startDate || !endDate) return null
      return { startDate, endDate }
    }
    return { period }
  }, [period, startDate, endDate, customReady])

  const applyCustomRange = useCallback((nextStart, nextEnd) => {
    setStartDate(nextStart)
    setEndDate(nextEnd)
    setCustomReady(true)
    setPeriod('custom')
  }, [])

  const resetFilters = useCallback(() => {
    setPeriod('all')
    setStartDate(DEFAULT_START)
    setEndDate(DEFAULT_END)
    setCustomReady(false)
  }, [])

  const selectPreset = useCallback((value) => {
    setPeriod(value)
    setCustomReady(false)
    if (value === 'all') {
      setStartDate(DEFAULT_START)
      setEndDate(DEFAULT_END)
      return
    }
    if (value !== 'custom') {
      setStartDate('')
      setEndDate('')
    }
  }, [])

  const currentPreset = PRESETS.find((p) => p.value === period)
  const isCustom = period === 'custom'

  return (
    <FilterContext.Provider value={{
      period, setPeriod,
      startDate, setStartDate,
      endDate, setEndDate,
      customReady, setCustomReady,
      filterParams,
      applyCustomRange,
      selectPreset,
      resetFilters,
      PRESETS,
      currentPreset,
      isCustom,
      DEFAULT_START,
      DEFAULT_END,
    }}>
      {children}
    </FilterContext.Provider>
  )
}

export function useFilters() {
  const ctx = useContext(FilterContext)
  if (!ctx) throw new Error('useFilters must be used inside FilterProvider')
  return ctx
}

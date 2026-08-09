import { createContext, useContext, useState, useCallback } from 'react'

/**
 * Global filter state shared across all dashboard pages.
 * The dashboard defaults to the full available range for the current dataset.
 */

const DEFAULT_START = '2026-01-01'
const DEFAULT_END = '2026-06-15'

const PRESETS = [
  { value: 'all',        label: 'All available data' },
  { value: '7d',         label: 'Last 7 days' },
  { value: '30d',        label: 'Last 30 days' },
  { value: 'month',      label: 'This month' },
  { value: 'prev_month', label: 'Previous month' },
  { value: 'custom',     label: 'Custom range' },
]

const FilterContext = createContext(null)

export function FilterProvider({ children }) {
  const [period, setPeriod] = useState('all')
  const [startDate, setStartDate] = useState(DEFAULT_START)
  const [endDate, setEndDate] = useState(DEFAULT_END)

  const filterParams = useCallback(() => {
    if (period === 'all') {
      return { startDate: DEFAULT_START, endDate: DEFAULT_END }
    }
    if (period === 'custom') {
      return {
        startDate: startDate || DEFAULT_START,
        endDate: endDate || DEFAULT_END,
      }
    }
    return { period }
  }, [period, startDate, endDate])

  const resetFilters = useCallback(() => {
    setPeriod('all')
    setStartDate(DEFAULT_START)
    setEndDate(DEFAULT_END)
  }, [])

  const currentPreset = PRESETS.find((p) => p.value === period)
  const isCustom = period === 'custom'

  return (
    <FilterContext.Provider value={{
      period, setPeriod,
      startDate, setStartDate,
      endDate, setEndDate,
      filterParams,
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

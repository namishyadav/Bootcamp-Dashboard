/**
 * Validation helpers for query parameters.
 */

const ALLOWED_PERIODS = ['all', '7d', '30d', 'month', 'prev_month', 'custom']
const DEFAULT_START = '2026-01-01'
const DEFAULT_END = '2026-06-15'

/**
 * Parse and validate date range from query params.
 * Supports:
 *   ?period=all | 7d | 30d | month | prev_month
 *   ?startDate=YYYY-MM-DD&endDate=YYYY-MM-DD  (custom range)
 *
 * Returns { startDate: Date, endDate: Date, label: string }
 * Throws a string error message on invalid input.
 */
export function parseDateRange(query) {
  const { period, startDate, endDate } = query

  const now   = new Date()
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())

  // Custom range
  if (startDate || endDate) {
    if (!startDate || !endDate) {
      throw 'Both startDate and endDate are required for a custom range'
    }
    const s = new Date(startDate)
    const e = new Date(endDate)
    if (isNaN(s.getTime())) throw `Invalid startDate: ${startDate}`
    if (isNaN(e.getTime())) throw `Invalid endDate: ${endDate}`
    if (s > e) throw 'startDate must be before endDate'
    // Cap custom range at 2 years to prevent giant queries
    const diffDays = (e - s) / (1000 * 60 * 60 * 24)
    if (diffDays > 730) throw 'Date range cannot exceed 730 days'
    return { startDate: s, endDate: e, label: 'Custom range' }
  }

  // Preset periods
  const p = period || '30d'
  if (!ALLOWED_PERIODS.includes(p)) {
    throw `Invalid period. Allowed: ${ALLOWED_PERIODS.join(', ')}`
  }

  switch (p) {
    case '7d': {
      const s = new Date(today); s.setDate(s.getDate() - 6)
      return { startDate: s, endDate: today, label: 'Last 7 days' }
    }
    case '30d': {
      const s = new Date(today); s.setDate(s.getDate() - 29)
      return { startDate: s, endDate: today, label: 'Last 30 days' }
    }
    case 'month': {
      const s = new Date(now.getFullYear(), now.getMonth(), 1)
      return { startDate: s, endDate: today, label: 'This month' }
    }
    case 'prev_month': {
      const s = new Date(now.getFullYear(), now.getMonth() - 1, 1)
      const e = new Date(now.getFullYear(), now.getMonth(), 0)
      return { startDate: s, endDate: e, label: 'Previous month' }
    }
    case 'all': {
      const s = new Date(DEFAULT_START)
      const e = new Date(DEFAULT_END)
      return { startDate: s, endDate: e, label: 'All available data' }
    }
    default: {
      const s = new Date(today); s.setDate(s.getDate() - 29)
      return { startDate: s, endDate: today, label: 'Last 30 days' }
    }
  }
}

/**
 * Returns the prior period of equal length immediately before [startDate, endDate].
 */
export function priorPeriod(startDate, endDate) {
  const diffMs = endDate.getTime() - startDate.getTime()
  const prevEnd   = new Date(startDate.getTime() - 1)           // day before start
  const prevStart = new Date(prevEnd.getTime() - diffMs)
  return { startDate: prevStart, endDate: prevEnd }
}

/**
 * Validate and clamp pagination params.
 */
export function parsePagination(query, maxLimit = 100) {
  const page  = Math.max(1, parseInt(query.page)  || 1)
  const limit = Math.min(maxLimit, Math.max(1, parseInt(query.limit) || 20))
  return { page, limit, from: (page - 1) * limit, to: (page - 1) * limit + limit - 1 }
}

/**
 * Validate a sort column against an allowlist.
 */
export function parseSort(query, allowedCols, defaultCol) {
  const col = allowedCols.includes(query.sort) ? query.sort : defaultCol
  const asc = query.dir === 'asc'
  return { col, asc }
}

/**
 * Format a Date to YYYY-MM-DD for Supabase range queries.
 */
export function toISODate(d) {
  return d.toISOString().slice(0, 10)
}

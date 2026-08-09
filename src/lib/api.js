/**
 * Centralized API client.
 * All network calls go through here so error handling, base URL,
 * and response unwrapping are done in one place.
 *
 * Every server endpoint returns { success, data, error }.
 * apiGet() throws a plain string message on failure so callers
 * can do:   const data = await apiGet('/api/...')
 */
import axios from 'axios'

const client = axios.create({
  // Use an explicit backend URL when configured, otherwise rely on the Vite
  // dev server proxy rewriting /api → http://localhost:3001/api.
  baseURL: import.meta.env.VITE_API_BASE_URL || '/',
  timeout: 20000,
})

/**
 * Core GET helper.
 * @param {string} url   - e.g. '/api/dashboard/kpis'
 * @param {object} params - query string params
 * @returns the `data` field from { success, data, error }
 * @throws string error message
 */
export async function apiGet(url, params = {}) {
  const res = await client.get(url, { params })
  const body = res.data

  // Legacy resource routes return { rows, total } without success wrapper
  // Dashboard routes return { success, data, error }
  if ('success' in body) {
    if (!body.success) throw body.error?.message || 'Unknown error'
    return body.data
  }
  // Fall-through for legacy routes (still used by resource pages)
  return body
}

// ── Dashboard endpoints ───────────────────────────────────────────────────

export const dashboardApi = {
  kpis:         (params) => apiGet('/api/dashboard/kpis',          params),
  revenue:      (params) => apiGet('/api/dashboard/revenue',       params),
  orders:       (params) => apiGet('/api/dashboard/orders',        params),
  destinations: (params) => apiGet('/api/dashboard/destinations',  params),
  products:     (params) => apiGet('/api/dashboard/products',      params),
  users:        (params) => apiGet('/api/dashboard/users',         params),
  recentOrders: (params) => apiGet('/api/dashboard/recent-orders', params),
}

// ── Resource endpoints ────────────────────────────────────────────────────

export const resourceApi = {
  orders:       (params) => apiGet('/api/orders',       params),
  products:     (params) => apiGet('/api/products',     params),
  users:        (params) => apiGet('/api/users',        params),
  destinations: (params) => apiGet('/api/destinations', params),
}

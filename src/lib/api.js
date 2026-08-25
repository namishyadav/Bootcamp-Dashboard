/**
 * Centralized API client.
 * All network calls go through here so error handling, base URL,
 * and response unwrapping are done in one place.
 */
import axios from 'axios'

export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || ''

const client = axios.create({
  baseURL: API_BASE_URL || '/',
  timeout: 10000,
})

export class ApiError extends Error {
  constructor(message, { isNetwork = false, status } = {}) {
    super(message)
    this.name = 'ApiError'
    this.isNetwork = isNetwork
    this.status = status
  }
}

function normalizeError(err) {
  if (err instanceof ApiError) return err
  if (typeof err === 'string') return new ApiError(err)

  if (!err.response) {
    return new ApiError('Unable to connect to the dashboard API.', { isNetwork: true })
  }

  // 404 with no configured backend means the API server isn't reachable
  if (err.response.status === 404 && !API_BASE_URL) {
    return new ApiError('Unable to connect to the dashboard API. No backend URL configured.', { isNetwork: true })
  }

  const body = err.response.data
  const message = body?.error?.message || err.message || 'Request failed'
  return new ApiError(message, { isNetwork: false, status: err.response.status })
}

function unwrapBody(body) {
  if ('success' in body) {
    if (!body.success) throw new ApiError(body.error?.message || 'Unknown error')
    return body.data
  }
  return body
}

/**
 * @param {string} url
 * @param {object} params
 * @param {{ signal?: AbortSignal }} options
 */
export async function apiGet(url, params = {}, options = {}) {
  try {
    const res = await client.get(url, { params, signal: options.signal })
    return unwrapBody(res.data)
  } catch (err) {
    if (err?.code === 'ERR_CANCELED' || err?.name === 'CanceledError') throw err
    throw normalizeError(err)
  }
}

export async function checkHealth(options = {}) {
  const data = await apiGet('/api/health', {}, options)
  return data?.status === 'ok'
}

export const dashboardApi = {
  kpis:         (params, options) => apiGet('/api/dashboard/kpis',          params, options),
  revenue:      (params, options) => apiGet('/api/dashboard/revenue',       params, options),
  orders:       (params, options) => apiGet('/api/dashboard/orders',        params, options),
  destinations: (params, options) => apiGet('/api/dashboard/destinations',  params, options),
  products:     (params, options) => apiGet('/api/dashboard/products',      params, options),
  users:        (params, options) => apiGet('/api/dashboard/users',         params, options),
  recentOrders: (params, options) => apiGet('/api/dashboard/recent-orders', params, options),
}

export const resourceApi = {
  orders:       (params, options) => apiGet('/api/orders',       params, options),
  products:     (params, options) => apiGet('/api/products',     params, options),
  users:        (params, options) => apiGet('/api/users',        params, options),
  destinations: (params, options) => apiGet('/api/destinations', params, options),
}

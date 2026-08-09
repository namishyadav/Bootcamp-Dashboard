import { useState, useEffect, useCallback, useRef } from 'react'
import { apiGet } from '../lib/api'

/**
 * Generic data-fetching hook backed by the centralized apiGet client.
 * Supports abort on unmount / param change to prevent stale responses.
 *
 * @param {string|null} url    - null disables fetching
 * @param {object}      params - query params; change triggers a re-fetch
 */
export function useApi(url, params = {}) {
  const [data,    setData]    = useState(null)
  const [loading, setLoading] = useState(!!url)
  const [error,   setError]   = useState(null)
  const abortRef = useRef(null)

  const paramsKey = JSON.stringify(params)

  const run = useCallback(async () => {
    if (!url) return
    // Cancel any previous in-flight request
    if (abortRef.current) abortRef.current.abort()
    abortRef.current = new AbortController()

    setLoading(true)
    setError(null)
    try {
      const result = await apiGet(url, params)
      setData(result)
    } catch (err) {
      if (err?.code === 'ERR_CANCELED') return   // aborted — ignore
      setError(typeof err === 'string' ? err : err?.message || 'Request failed')
    } finally {
      setLoading(false)
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [url, paramsKey])

  useEffect(() => {
    run()
    return () => { abortRef.current?.abort() }
  }, [run])

  return { data, loading, error, refresh: run }
}

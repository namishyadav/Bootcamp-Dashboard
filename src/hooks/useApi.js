import { useState, useEffect, useCallback, useRef } from 'react'
import { apiGet, ApiError } from '../lib/api'

/**
 * Generic data-fetching hook backed by the centralized apiGet client.
 *
 * @param {string|null} url    - null disables fetching
 * @param {object|null} params - query params; change triggers a re-fetch
 */
export function useApi(url, params = {}) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(!!url)
  const [error, setError] = useState(null)
  const abortRef = useRef(null)

  const paramsKey = JSON.stringify(params ?? {})
  const enabled = Boolean(url && params)

  const run = useCallback(async () => {
    if (!enabled) {
      setLoading(false)
      setError(null)
      return
    }

    if (abortRef.current) abortRef.current.abort()
    abortRef.current = new AbortController()

    setLoading(true)
    setError(null)
    setData(null)

    try {
      const result = await apiGet(url, params, { signal: abortRef.current.signal })
      setData(result)
    } catch (err) {
      if (err?.code === 'ERR_CANCELED' || err?.name === 'CanceledError') return
      if (err instanceof ApiError) {
        setError(err)
      } else {
        setError(new ApiError(err?.message || 'Request failed'))
      }
    } finally {
      setLoading(false)
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [url, paramsKey, enabled])

  useEffect(() => {
    run()
    return () => { abortRef.current?.abort() }
  }, [run])

  return { data, loading, error, refresh: run }
}

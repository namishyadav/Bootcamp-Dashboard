import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { checkHealth } from '../lib/api'

const ConnectionContext = createContext(null)

export function ConnectionProvider({ children }) {
  const [status, setStatus] = useState('connecting')
  const [refreshNonce, setRefreshNonce] = useState(0)

  const runHealthCheck = useCallback(async () => {
    setStatus('connecting')
    try {
      const ok = await checkHealth()
      setStatus(ok ? 'connected' : 'offline')
      return ok
    } catch {
      setStatus('offline')
      return false
    }
  }, [])

  useEffect(() => {
    runHealthCheck()
  }, [runHealthCheck])

  const retry = useCallback(async () => {
    const ok = await runHealthCheck()
    if (ok) setRefreshNonce((value) => value + 1)
    return ok
  }, [runHealthCheck])

  const bumpRefresh = useCallback(() => {
    setRefreshNonce((value) => value + 1)
  }, [])

  return (
    <ConnectionContext.Provider value={{
      status,
      refreshNonce,
      retry,
      bumpRefresh,
    }}>
      {children}
    </ConnectionContext.Provider>
  )
}

export function useConnection() {
  const ctx = useContext(ConnectionContext)
  if (!ctx) throw new Error('useConnection must be used inside ConnectionProvider')
  return ctx
}

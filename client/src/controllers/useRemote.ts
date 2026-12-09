import { useCallback, useEffect, useRef, useState } from 'react'
import { getErrorMessage } from '../services/api'

interface Settled<T> {
  key: string
  data?: T
  error?: string
}

// Loads data whenever `key` changes. Old data stays visible while the next request is in flight,
// and `reload()` runs the same request again (e.g. after an edit).
export function useRemote<T>(fetcher: () => Promise<T>, key: string) {
  const [settled, setSettled] = useState<Settled<T> | null>(null)
  const [nonce, setNonce] = useState(0)
  const fetcherRef = useRef(fetcher)

  useEffect(() => {
    fetcherRef.current = fetcher
  })

  const fullKey = `${key}#${nonce}`

  useEffect(() => {
    let cancelled = false
    fetcherRef
      .current()
      .then((data) => !cancelled && setSettled({ key: fullKey, data }))
      .catch((error: unknown) => !cancelled && setSettled((prev) => ({ key: fullKey, data: prev?.data, error: getErrorMessage(error) })))
    return () => {
      cancelled = true
    }
  }, [fullKey])

  const reload = useCallback(() => setNonce((n) => n + 1), [])

  return {
    data: settled?.data,
    error: settled?.key === fullKey ? settled.error : undefined,
    loading: settled?.key !== fullKey,
    reload,
  }
}

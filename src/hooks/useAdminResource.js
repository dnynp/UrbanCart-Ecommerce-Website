import { useCallback, useEffect, useRef, useState } from 'react'

/**
 * Small data-loading helper for admin screens. The `key` represents the
 * current query (filters, page, or selected record). When it changes, fresh
 * data loads while the previous result stays visible to avoid a flashing table.
 *
 * Returns `{ loading, error, data, reload, mutate }`. Passing `null` skips
 * loading, which is useful while a modal is closed.
 */
export function useAdminResource(key, loader) {
  const loaderRef = useRef(loader)
  const [nonce, setNonce] = useState(0)
  const effectiveKey = key == null ? null : `${key}#${nonce}`
  const [state, setState] = useState({ key: null, loading: false, error: null, data: null })

  // Keep the newest loader without adding it to the effect's dependencies.
  useEffect(() => {
    loaderRef.current = loader
  })

  useEffect(() => {
    if (effectiveKey == null) return undefined
    let alive = true
    Promise.resolve()
      .then(() => loaderRef.current())
      .then((data) => {
        if (alive) setState({ key: effectiveKey, loading: false, error: null, data })
      })
      .catch((error) => {
        if (alive) {
          setState({
            key: effectiveKey,
            loading: false,
            error: error?.message || 'Something went wrong. Please try again.',
            data: null,
          })
        }
      })
    return () => {
      alive = false
    }
  }, [effectiveKey])

  const reload = useCallback(() => setNonce((value) => value + 1), [])

  const mutate = useCallback((updater) => {
    setState((previous) => {
      if (previous.key == null) return previous
      const nextData = typeof updater === 'function' ? updater(previous.data) : updater
      return { ...previous, data: nextData }
    })
  }, [])

  if (effectiveKey == null) return { loading: false, error: null, data: null, reload, mutate }
  if (state.key === effectiveKey) {
    return { loading: state.loading, error: state.error, data: state.data, reload, mutate }
  }
  return { loading: true, error: null, data: state.data, reload, mutate }
}

import { useEffect } from 'react'
import { useCatalogStore } from '@/context/catalogStore'

/** Load the public catalogue once per app session (API mode only). */
export function useCatalogLoader() {
  const status = useCatalogStore((state) => state.status)
  const loaded = useCatalogStore((state) => state.loaded)
  const load = useCatalogStore((state) => state.load)

  useEffect(() => {
    if (!loaded && status !== 'loading' && status !== 'error') load()
  }, [loaded, status, load])

  return useCatalogStore()
}

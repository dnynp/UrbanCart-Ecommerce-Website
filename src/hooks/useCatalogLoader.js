import { useEffect } from 'react'
import { useCatalogStore } from '@/context/catalogStore'

/** Loads the public catalogue once per app session in API mode. */
export function useCatalogLoader() {
  const status = useCatalogStore((state) => state.status)
  const loaded = useCatalogStore((state) => state.loaded)
  const load = useCatalogStore((state) => state.load)

  useEffect(() => {
    if (!loaded && status !== 'loading' && status !== 'error') load()
  }, [loaded, status, load])

  return useCatalogStore()
}

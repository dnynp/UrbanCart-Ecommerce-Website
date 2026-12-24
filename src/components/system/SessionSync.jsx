import { useEffect } from 'react'
import { useAuthStore } from '@/context/authStore'
import { onSessionExpired } from '@/services/session'
import { toast } from '@/context/toastStore'

/**
 * Restores a saved API session at startup. If the HTTP layer reports an
 * unrecoverable 401, it clears local state and lets the user know.
 */
export default function SessionSync() {
  const initialize = useAuthStore((state) => state.initialize)
  const handleSessionExpired = useAuthStore((state) => state.handleSessionExpired)

  useEffect(() => {
    initialize()
  }, [initialize])

  useEffect(
    () =>
      onSessionExpired(() => {
        handleSessionExpired()
        toast.info('Session expired', 'Please sign in again to continue.')
      }),
    [handleSessionExpired]
  )

  return null
}

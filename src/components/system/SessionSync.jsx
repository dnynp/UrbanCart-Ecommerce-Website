import { useEffect } from 'react'
import { useAuthStore } from '@/context/authStore'
import { onSessionExpired } from '@/services/session'
import { toast } from '@/context/toastStore'

/**
 * Restores a persisted API session on startup and reacts to unrecoverable
 * 401s from the HTTP layer by clearing local state and telling the user.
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

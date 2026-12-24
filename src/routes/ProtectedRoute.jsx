import { useState } from 'react'
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuthStore } from '@/context/authStore'
import PageLoader from '@/components/common/PageLoader'

/**
 * Protects account pages by sending guests to sign-in and remembering where
 * they were going. Saved API sessions restore asynchronously, so a loader
 * appears until that check finishes.
 */
export default function ProtectedRoute() {
  const user = useAuthStore((state) => state.user)
  const ready = useAuthStore((state) => state.ready)
  const location = useLocation()
  // Keep the first destination so re-renders do not change the return URL.
  const [from] = useState(() => ({ pathname: location.pathname, search: location.search }))

  if (!user && !ready) {
    return <PageLoader />
  }

  if (!user) {
    return <Navigate to="/login" replace state={{ from }} />
  }

  return <Outlet />
}

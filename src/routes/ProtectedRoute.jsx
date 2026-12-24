import { useState } from 'react'
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuthStore } from '@/context/authStore'
import PageLoader from '@/components/common/PageLoader'

/**
 * Route guard for account pages. Redirects guests to the sign-in screen while
 * remembering the page they were headed to. A persisted API session is
 * restored asynchronously, so a loader is shown until that settles.
 */
export default function ProtectedRoute() {
  const user = useAuthStore((state) => state.user)
  const ready = useAuthStore((state) => state.ready)
  const location = useLocation()
  // Capture the first protected destination once so the login redirect keeps
  // pointing at it even if the guard re-renders while the redirect settles.
  const [from] = useState(() => ({ pathname: location.pathname, search: location.search }))

  if (!user && !ready) {
    return <PageLoader />
  }

  if (!user) {
    return <Navigate to="/login" replace state={{ from }} />
  }

  return <Outlet />
}

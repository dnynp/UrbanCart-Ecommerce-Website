import { Suspense, useState } from 'react'
import { Link, Navigate, Outlet, useLocation } from 'react-router-dom'
import { ArrowLeft, ShieldAlert, ShieldCheck } from 'lucide-react'
import Logo from '@/components/common/Logo'
import PageLoader from '@/components/common/PageLoader'
import { AdminButton } from '@/components/admin/AdminUi'
import { useAuthStore } from '@/context/authStore'
import { toast } from '@/context/toastStore'
import { DEMO_MODE } from '@/services/runtime'
import { DEMO_ADMIN_EMAIL, DEMO_ADMIN_NAME } from '@/utils/admin'

/**
 * Route guard for the admin console.
 *
 * Guests are sent to the sign-in screen with the admin URL remembered. In API
 * mode the account must carry the ADMIN role issued by Spring Boot; in demo
 * mode the same rule applies to the browser-local session, and anyone signed
 * in with a customer account can switch to the documented demo administrator.
 */
export default function AdminRoute() {
  const user = useAuthStore((state) => state.user)
  const ready = useAuthStore((state) => state.ready)
  const signIn = useAuthStore((state) => state.signIn)
  const location = useLocation()
  const [from] = useState(() => ({ pathname: location.pathname, search: location.search }))

  if (!user && !ready) {
    return <PageLoader />
  }

  if (!user) {
    return <Navigate to="/login" replace state={{ from }} />
  }

  if (user.role !== 'ADMIN') {
    const continueAsDemoAdmin = () => {
      signIn({ name: DEMO_ADMIN_NAME, email: DEMO_ADMIN_EMAIL, role: 'ADMIN' })
      toast.success('Demo admin signed in', 'You now have access to the sample admin console.')
    }

    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-bg px-4 py-12 text-center text-ink">
        <Logo className="mb-8" />
        <div className="w-full max-w-md rounded-2xl border border-line/10 bg-surface p-6 sm:p-8">
          <span className="mx-auto grid h-12 w-12 place-items-center rounded-xl bg-amber-500/15 text-amber-700 dark:text-amber-300">
            <ShieldAlert size={22} aria-hidden="true" />
          </span>
          <h1 className="mt-4 text-2xl font-semibold">Admin access required</h1>
          {DEMO_MODE ? (
            <p className="mt-3 text-sm leading-6 text-muted">
              You are signed in as <span className="font-medium text-ink">{user.email}</span>, which
              does not have admin access in this demo. Continue as the demo administrator to manage
              the sample catalogue, orders and reviews stored in this browser.
            </p>
          ) : (
            <p className="mt-3 text-sm leading-6 text-muted">
              You are signed in as <span className="font-medium text-ink">{user.email}</span>. The
              admin console is only available to UrbanCart accounts with the ADMIN role. Sign in
              with an administrator account to continue.
            </p>
          )}
          <div className="mt-6 flex flex-col gap-2.5">
            {DEMO_MODE && (
              <AdminButton size="lg" icon={ShieldCheck} onClick={continueAsDemoAdmin}>
                Continue as demo admin
              </AdminButton>
            )}
            <Link
              to="/"
              className="inline-flex h-10 items-center justify-center gap-1.5 rounded-lg border border-line/15 bg-raised px-4 text-sm font-semibold text-ink transition-colors hover:bg-line/10"
            >
              <ArrowLeft size={15} aria-hidden="true" />
              Back to storefront
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <Suspense fallback={<PageLoader />}>
      <Outlet />
    </Suspense>
  )
}

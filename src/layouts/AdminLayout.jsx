import { Suspense, useCallback, useEffect, useMemo, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import {
  Boxes,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  ReceiptText,
  ShieldCheck,
  Star,
  Store,
  Tags,
  TicketPercent,
  Users,
  X,
} from 'lucide-react'
import Logo from '@/components/common/Logo'
import ThemeToggle from '@/components/common/ThemeToggle'
import Toaster from '@/components/common/Toaster'
import { AdminButton, LoadingState } from '@/components/admin/AdminUi'
import { useAuthStore } from '@/context/authStore'
import { toast } from '@/context/toastStore'
import { useFocusTrap } from '@/hooks/useFocusTrap'
import { useLockBodyScroll } from '@/hooks/useLockBodyScroll'
import { cn } from '@/utils/cn'
import { initials } from '@/utils/format'

const NAV_GROUPS = [
  {
    label: 'Overview',
    items: [{ to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true }],
  },
  {
    label: 'Store operations',
    items: [
      { to: '/admin/orders', label: 'Orders', icon: ReceiptText },
      { to: '/admin/products', label: 'Products', icon: Package },
      { to: '/admin/inventory', label: 'Inventory', icon: Boxes },
      { to: '/admin/customers', label: 'Customers', icon: Users },
      { to: '/admin/reviews', label: 'Reviews', icon: Star },
    ],
  },
  {
    label: 'Marketing & catalogue',
    items: [
      { to: '/admin/coupons', label: 'Coupons', icon: TicketPercent },
      { to: '/admin/catalog', label: 'Catalog', icon: Tags },
    ],
  },
]

const ALL_NAV_ITEMS = NAV_GROUPS.flatMap((group) => group.items)

function isItemActive(item, pathname) {
  if (item.end) return pathname === item.to
  return pathname === item.to || pathname.startsWith(`${item.to}/`)
}

function SidebarContent({ onNavigate }) {
  const user = useAuthStore((state) => state.user)
  const signOut = useAuthStore((state) => state.signOut)
  const navigate = useNavigate()

  const handleSignOut = () => {
    signOut()
    toast.info('Signed out', 'You have been signed out of the admin console.')
    navigate('/')
  }

  return (
    <>
      <div className="flex h-16 shrink-0 items-center justify-between gap-2 border-b border-line/10 px-5">
        <Logo onClick={onNavigate} />
        <span className="inline-flex items-center gap-1 rounded-md bg-accent/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-accent-strong ring-1 ring-inset ring-accent/30">
          <ShieldCheck size={11} aria-hidden="true" />
          Admin
        </span>
      </div>

      <nav aria-label="Admin" className="flex-1 overflow-y-auto px-3 py-4">
        {NAV_GROUPS.map((group) => (
          <div key={group.label} className="mb-5 last:mb-0">
            <p className="px-3 pb-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-muted">
              {group.label}
            </p>
            <ul className="space-y-0.5">
              {group.items.map((item) => {
                const Icon = item.icon
                return (
                  <li key={item.to}>
                    <NavLink
                      to={item.to}
                      end={item.end}
                      onClick={onNavigate}
                      className={({ isActive }) =>
                        cn(
                          'flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent',
                          isActive
                            ? 'bg-accent/15 text-ink shadow-[inset_2px_0_0_rgb(var(--accent))]'
                            : 'text-muted hover:bg-line/[0.08] hover:text-ink'
                        )
                      }
                    >
                      <Icon size={16} aria-hidden="true" />
                      {item.label}
                    </NavLink>
                  </li>
                )
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="shrink-0 border-t border-line/10 p-3">
        <Link
          to="/"
          onClick={onNavigate}
          className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-muted transition-colors hover:bg-line/[0.08] hover:text-ink"
        >
          <Store size={16} aria-hidden="true" />
          View storefront
        </Link>
        {user && (
          <div className="mt-1 flex items-center gap-2.5 rounded-lg px-3 py-2">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-accent text-xs font-semibold text-accent-ink">
              {initials(user.name) || 'AD'}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-ink">{user.name}</p>
              <p className="truncate text-xs text-muted">{user.email}</p>
            </div>
            <AdminButton
              variant="ghost"
              size="icon-sm"
              icon={LogOut}
              onClick={handleSignOut}
              aria-label="Sign out"
              title="Sign out"
            />
          </div>
        )}
      </div>
    </>
  )
}

export default function AdminLayout() {
  const location = useLocation()
  // The drawer remembers which route it was opened for, so navigating to a
  // new page closes it automatically without a state-syncing effect.
  const [mobileOpenPath, setMobileOpenPath] = useState(null)
  const mobileOpen = mobileOpenPath === location.pathname
  const openMobile = useCallback(() => setMobileOpenPath(location.pathname), [location.pathname])
  const closeMobile = useCallback(() => setMobileOpenPath(null), [])
  const mobileRef = useFocusTrap(mobileOpen, closeMobile)
  useLockBodyScroll(mobileOpen)

  useEffect(() => {
    if (!mobileOpen) return undefined
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setMobileOpenPath(null)
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [mobileOpen])

  const activeItem = useMemo(() => {
    const matches = ALL_NAV_ITEMS.filter((item) => isItemActive(item, location.pathname))
    return matches.sort((a, b) => b.to.length - a.to.length)[0]
  }, [location.pathname])

  return (
    <div className="min-h-screen bg-bg text-ink">
      <a
        href="#admin-main"
        className="sr-only z-[200] rounded-lg bg-accent px-4 py-3 text-sm font-semibold text-accent-ink focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Skip to admin content
      </a>

      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col border-r border-line/10 bg-surface lg:flex">
        <SidebarContent onNavigate={undefined} />
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-[80] lg:hidden">
          <div className="absolute inset-0 bg-black/60" onClick={closeMobile} aria-hidden="true" />
          <aside
            ref={mobileRef}
            role="dialog"
            aria-modal="true"
            aria-label="Admin navigation"
            tabIndex={-1}
            className="absolute inset-y-0 left-0 flex w-72 max-w-[85vw] flex-col border-r border-line/10 bg-surface outline-none"
          >
            <button
              type="button"
              onClick={closeMobile}
              aria-label="Close admin navigation"
              className="absolute right-3 top-3.5 z-10 grid h-9 w-9 place-items-center rounded-lg text-muted transition-colors hover:bg-line/10 hover:text-ink"
            >
              <X size={18} aria-hidden="true" />
            </button>
            <SidebarContent onNavigate={closeMobile} />
          </aside>
        </div>
      )}

      <div className="flex min-h-screen flex-col lg:pl-64">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-line/10 bg-bg px-4 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-2">
            <button
              type="button"
              onClick={openMobile}
              aria-label="Open admin navigation"
              className="grid h-10 w-10 shrink-0 place-items-center rounded-lg text-ink transition-colors hover:bg-line/10 lg:hidden"
            >
              <Menu size={20} aria-hidden="true" />
            </button>
            <p className="truncate text-sm font-medium text-muted">
              UrbanCart <span className="mx-1.5 text-muted/50">/</span>
              <span className="font-semibold text-ink">{activeItem?.label || 'Admin'}</span>
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <ThemeToggle />
            <Link
              to="/"
              className="hidden h-10 items-center gap-1.5 rounded-lg border border-line/15 bg-raised px-3.5 text-sm font-semibold text-ink transition-colors hover:bg-line/10 sm:inline-flex"
            >
              <Store size={15} aria-hidden="true" />
              View store
            </Link>
          </div>
        </header>

        <main id="admin-main" tabIndex={-1} className="flex-1 px-4 py-6 outline-none sm:px-6 lg:px-8 lg:py-8">
          <div className="mx-auto w-full max-w-6xl">
            <Suspense fallback={<LoadingState label="Loading admin view…" />}>
              <Outlet />
            </Suspense>
          </div>
        </main>
      </div>

      {/* Admin toasts use solid surfaces: no glassmorphism inside the console. */}
      <Toaster solid />
    </div>
  )
}

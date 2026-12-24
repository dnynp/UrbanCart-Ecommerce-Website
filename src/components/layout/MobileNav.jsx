import { createPortal } from 'react-dom'
import { Link, useLocation } from 'react-router-dom'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ArrowUpRight, Heart, LogIn, ShieldCheck, ShoppingBag, UserRound, X } from 'lucide-react'
import Logo from '@/components/common/Logo'
import ThemeToggle from '@/components/common/ThemeToggle'
import { useUiStore } from '@/context/uiStore'
import { useCartStore } from '@/context/cartStore'
import { useWishlistStore } from '@/context/wishlistStore'
import { useAuthStore } from '@/context/authStore'
import { useCatalog } from '@/hooks/useCatalog'
import { useFocusTrap } from '@/hooks/useFocusTrap'
import { useLockBodyScroll } from '@/hooks/useLockBodyScroll'
import { buttonStyles } from '@/utils/buttonStyles'

const LINKS = [
  { label: 'Home', to: '/', end: true },
  { label: 'Shop', to: '/shop' },
  { label: 'New Arrivals', to: '/shop?sort=newest' },
  { label: 'Wishlist', to: '/wishlist' },
  { label: 'About', to: '/about' },
  { label: 'Contact', to: '/contact' },
  { label: 'FAQ', to: '/faq' },
]

export default function MobileNav() {
  const open = useUiStore((state) => state.mobileNavOpen)
  const close = useUiStore((state) => state.closeMobileNav)
  const openCart = useUiStore((state) => state.openCart)
  const cartCount = useCartStore((state) =>
    state.items.reduce((sum, item) => sum + item.quantity, 0)
  )
  const wishlistCount = useWishlistStore((state) => state.ids.length)
  const user = useAuthStore((state) => state.user)
  const { categories } = useCatalog()
  const location = useLocation()
  const reduceMotion = useReducedMotion()
  const containerRef = useFocusTrap(open, close)
  useLockBodyScroll(open)

  const links = user?.role === 'ADMIN' ? [...LINKS, { label: 'Admin panel', to: '/admin' }] : LINKS

  const isLinkActive = (link) => {
    if (link.to === '/') return location.pathname === '/'
    if (link.to.startsWith('/shop')) {
      const newest = location.search.includes('sort=newest')
      return location.pathname === '/shop' && (link.to.includes('sort=newest') ? newest : !newest)
    }
    return location.pathname.startsWith(link.to)
  }

  return createPortal(
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[95] lg:hidden">
          <motion.div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={close}
            aria-hidden="true"
          />
          <motion.div
            ref={containerRef}
            role="dialog"
            aria-modal="true"
            aria-label="Site navigation"
            tabIndex={-1}
            initial={reduceMotion ? false : { x: '100%', opacity: 0.6 }}
            animate={{ x: 0, opacity: 1 }}
            exit={reduceMotion ? undefined : { x: '100%', opacity: 0.6 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-y-3 right-3 flex w-[min(88vw,22rem)] flex-col overflow-y-auto rounded-3xl border border-line/[0.12] bg-surface/95 shadow-soft outline-none backdrop-blur-2xl"
          >
            <div className="flex items-center justify-between px-5 py-4">
              <Logo onClick={close} />
              <button
                type="button"
                onClick={close}
                aria-label="Close navigation menu"
                className="pressable grid h-10 w-10 place-items-center rounded-full text-muted transition hover:bg-white/[0.06] hover:text-ink"
              >
                <X size={19} aria-hidden="true" />
              </button>
            </div>

            <nav aria-label="Mobile" className="flex-1 px-4 py-2">
              <ul className="space-y-1">
                {links.map((link) => (
                  <li key={link.to}>
                    <Link
                      to={link.to}
                      onClick={close}
                      aria-current={isLinkActive(link) ? 'page' : undefined}
                      className={[
                        'pressable flex items-center justify-between rounded-2xl px-4 py-3 font-display text-[17px] font-semibold transition',
                        isLinkActive(link)
                          ? 'bg-white/[0.07] text-ink shadow-[inset_2px_0_0_rgb(var(--accent))]'
                          : 'text-muted hover:bg-white/[0.04] hover:text-ink',
                      ].join(' ')}
                    >
                      {link.label}
                      {link.label === 'Admin panel' && (
                        <ShieldCheck size={16} className="text-accent-strong" aria-hidden="true" />
                      )}
                      {link.label === 'Wishlist' && wishlistCount > 0 && (
                        <span className="rounded-full bg-accent/15 px-2 py-0.5 text-xs font-semibold text-accent">
                          {wishlistCount}
                        </span>
                      )}
                    </Link>
                  </li>
                ))}
              </ul>

              <div className="mt-6 border-t border-line/10 pt-5">
                <p className="px-2 pb-2 text-[10px] font-semibold normal-case tracking-normal text-muted">
                  Categories
                </p>
                <div className="flex flex-wrap gap-2 px-1">
                  {categories.map((category) => (
                    <Link
                      key={category.name}
                      to={`/shop?category=${encodeURIComponent(category.name)}`}
                      onClick={close}
                      className="pressable inline-flex items-center gap-1.5 rounded-full border border-line/[0.14] bg-white/[0.04] px-3 py-1.5 text-xs font-medium text-ink transition hover:border-accent/40 hover:bg-accent/10"
                    >
                      {category.name}
                      <ArrowUpRight size={12} className="text-accent" aria-hidden="true" />
                    </Link>
                  ))}
                </div>
              </div>
            </nav>

            <div className="px-5 pb-6 pt-4">
              <div className="mb-4 flex items-center justify-between">
                <span className="text-sm font-medium text-muted">Appearance</span>
                <ThemeToggle />
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <Link
                  to={user ? '/profile' : '/login'}
                  onClick={close}
                  className={buttonStyles({ variant: 'outline', className: 'w-full' })}
                >
                  {user ? (
                    <UserRound size={16} aria-hidden="true" />
                  ) : (
                    <LogIn size={16} aria-hidden="true" />
                  )}
                  {user ? 'Profile' : 'Sign in'}
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    close()
                    openCart()
                  }}
                  className={buttonStyles({ variant: 'primary', className: 'w-full' })}
                >
                  <ShoppingBag size={16} aria-hidden="true" />
                  Bag ({cartCount})
                </button>
              </div>
              <div className="mt-5 flex items-center gap-2 text-xs text-muted">
                <Heart size={14} className="text-accent" aria-hidden="true" />
                Demo storefront · browse freely, nothing is charged.
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body
  )
}

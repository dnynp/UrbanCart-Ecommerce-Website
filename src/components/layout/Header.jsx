import { useEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import {
  ArrowUpRight,
  ChevronDown,
  Heart,
  Menu,
  Search,
  ShieldCheck,
  ShoppingBag,
  UserRound,
  X,
} from 'lucide-react'
import Logo from '@/components/common/Logo'
import ThemeToggle from '@/components/common/ThemeToggle'
import { useCartStore } from '@/context/cartStore'
import { useWishlistStore } from '@/context/wishlistStore'
import { useAuthStore } from '@/context/authStore'
import { useUiStore } from '@/context/uiStore'
import { useCatalog } from '@/hooks/useCatalog'
import { cn } from '@/utils/cn'

function CountBadge({ count }) {
  return (
    <AnimatePresence initial={false}>
      {count > 0 && (
        <motion.span
          key={count}
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.5, opacity: 0 }}
          transition={{ duration: 0.18, ease: 'easeOut' }}
          className="absolute -right-1 -top-1 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-accent px-1 text-[10px] font-semibold leading-none text-accent-ink ring-2 ring-surface"
          aria-hidden="true"
        >
          {count > 99 ? '99+' : count}
        </motion.span>
      )}
    </AnimatePresence>
  )
}

function ActiveIndicator() {
  return (
    <motion.span
      layoutId="nav-active-pill"
      className="absolute inset-0 rounded-full bg-line/[0.08] ring-1 ring-inset ring-line/[0.06]"
      transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
      aria-hidden="true"
    />
  )
}

export default function Header() {
  const location = useLocation()
  const navigate = useNavigate()
  const cartCount = useCartStore((state) =>
    state.items.reduce((sum, item) => sum + item.quantity, 0)
  )
  const wishlistCount = useWishlistStore((state) => state.ids.length)
  const user = useAuthStore((state) => state.user)
  const openCart = useUiStore((state) => state.openCart)
  const openSearch = useUiStore((state) => state.openSearch)
  const openMobileNav = useUiStore((state) => state.openMobileNav)
  const { categories, counts } = useCatalog()

  const [categoriesOpen, setCategoriesOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [query, setQuery] = useState('')
  const categoriesRef = useRef(null)
  const searchInputRef = useRef(null)
  const hasCategoryFilter = location.pathname === '/shop' && location.search.includes('category=')

  useEffect(() => {
    if (searchOpen) {
      const timer = setTimeout(() => searchInputRef.current?.focus(), 60)
      return () => clearTimeout(timer)
    }
    return undefined
  }, [searchOpen])

  useEffect(() => {
    if (!categoriesOpen) return undefined
    const onPointerDown = (event) => {
      if (categoriesRef.current && !categoriesRef.current.contains(event.target)) {
        setCategoriesOpen(false)
      }
    }
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setCategoriesOpen(false)
    }
    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [categoriesOpen])

  const handleSearchToggle = () => {
    if (window.matchMedia('(min-width: 768px)').matches) {
      setSearchOpen((value) => !value)
    } else {
      openSearch()
    }
  }

  const submitSearch = (event) => {
    event.preventDefault()
    const trimmed = query.trim()
    setSearchOpen(false)
    navigate(trimmed ? `/shop?search=${encodeURIComponent(trimmed)}` : '/shop')
  }

  const iconButton =
    'pressable relative grid h-10 w-10 place-items-center rounded-full text-ink transition hover:bg-white/[0.06] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/70'

  const navLink = (label, to, active) => (
    <Link
      key={label}
      to={to}
      onClick={() => {
        setCategoriesOpen(false)
        setSearchOpen(false)
      }}
      aria-current={active ? 'page' : undefined}
      className={cn(
        'pressable relative rounded-full px-3.5 py-2 text-[13px] font-medium transition hover:text-ink',
        active ? 'text-ink' : 'text-muted'
      )}
    >
      {active && <ActiveIndicator />}
      <span className="relative z-10">{label}</span>
    </Link>
  )

  const onShop = location.pathname === '/shop'
  const isNewArrivals = onShop && location.search.includes('sort=newest')
  return (
    <header className="sticky top-3 z-50 px-3 sm:top-4 sm:px-5 lg:px-8">
      <div className="mx-auto w-full max-w-shell">
        <div className="glass-strong flex h-16 items-center justify-between gap-2 rounded-full px-3 shadow-soft sm:gap-3 sm:px-4">
          <div className="flex min-w-0 items-center gap-2">
            <Logo className="shrink-0" />
          </div>

          <nav aria-label="Primary" className="hidden items-center gap-0.5 lg:flex">
            {navLink('Home', '/', location.pathname === '/')}
            {navLink('Shop', '/shop', onShop && !isNewArrivals && !hasCategoryFilter)}

            <div ref={categoriesRef} className="relative">
              <button
                type="button"
                aria-expanded={categoriesOpen}
                aria-haspopup="true"
                onClick={() => setCategoriesOpen((value) => !value)}
                className={cn(
                  'pressable relative flex items-center gap-1 rounded-full px-3.5 py-2 text-[13px] font-medium transition hover:text-ink',
                  hasCategoryFilter ? 'text-ink' : 'text-muted'
                )}
              >
                {hasCategoryFilter && <ActiveIndicator />}
                <span className="relative z-10">Categories</span>
                <ChevronDown
                  size={13}
                  className={cn('relative z-10 transition duration-200', categoriesOpen && 'rotate-180')}
                  aria-hidden="true"
                />
              </button>

              <AnimatePresence>
                {categoriesOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 8, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 6, scale: 0.98 }}
                    transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                    className="glass-strong absolute left-1/2 top-full z-20 mt-3 w-[24rem] -translate-x-1/2 rounded-2xl p-3 shadow-soft"
                  >
                    <p className="px-3 pb-2 pt-1 text-[10px] font-semibold normal-case tracking-normal text-muted">
                      Shop by category
                    </p>
                    <ul className="grid grid-cols-2 gap-1">
                      {categories.map((category) => (
                        <li key={category.name}>
                          <Link
                            to={`/shop?category=${encodeURIComponent(category.name)}`}
                            onClick={() => setCategoriesOpen(false)}
                            className="pressable flex items-center justify-between gap-2 rounded-2xl px-3 py-2.5 text-sm font-medium text-ink transition hover:bg-white/[0.06]"
                          >
                            <span className="truncate">{category.name}</span>
                            <span className="text-[11px] tabular-nums text-muted">
                              {counts[category.name] ?? category.productCount ?? ''}
                            </span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                    <Link
                      to="/shop"
                      onClick={() => setCategoriesOpen(false)}
                      className="mt-2 flex items-center justify-between rounded-2xl bg-accent px-4 py-2.5 text-xs font-semibold normal-case tracking-normal text-accent-ink transition hover:brightness-105"
                    >
                      View everything
                      <ArrowUpRight size={14} aria-hidden="true" />
                    </Link>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {navLink('New Arrivals', '/shop?sort=newest', isNewArrivals)}
            {navLink('About', '/about', location.pathname === '/about')}
          </nav>

          <div className="flex shrink-0 items-center gap-0.5 sm:gap-1">
            <AnimatePresence initial={false}>
              {searchOpen && (
                <motion.form
                  onSubmit={submitSearch}
                  initial={{ width: 0, opacity: 0 }}
                  animate={{ width: 208, opacity: 1 }}
                  exit={{ width: 0, opacity: 0 }}
                  transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                  className="hidden overflow-hidden md:block"
                  role="search"
                >
                  <label htmlFor="nav-search" className="sr-only">
                    Search products
                  </label>
                  <div className="flex h-10 items-center gap-2 rounded-full border border-line/[0.16] bg-white/[0.045] px-3">
                    <Search size={15} className="shrink-0 text-muted" aria-hidden="true" />
                    <input
                      ref={searchInputRef}
                      id="nav-search"
                      type="search"
                      value={query}
                      onChange={(event) => setQuery(event.target.value)}
                      onKeyDown={(event) => {
                        if (event.key === 'Escape') setSearchOpen(false)
                      }}
                      placeholder="Search the collection…"
                      autoComplete="off"
                      className="h-full min-w-0 flex-1 border-0 bg-transparent p-0 text-sm text-ink placeholder:text-muted/70 focus:outline-none focus:ring-0"
                    />
                  </div>
                </motion.form>
              )}
            </AnimatePresence>

            <button
              type="button"
              onClick={handleSearchToggle}
              aria-label={searchOpen ? 'Close search' : 'Search products'}
              aria-expanded={searchOpen}
              className={iconButton}
            >
              {searchOpen ? (
                <X size={18} aria-hidden="true" />
              ) : (
                <Search size={19} aria-hidden="true" />
              )}
            </button>

            <ThemeToggle className="hidden sm:inline-flex" />

            <Link
              to="/wishlist"
              aria-label={`Wishlist, ${wishlistCount} saved`}
              className={cn(iconButton, 'hidden sm:grid')}
            >
              <Heart size={19} aria-hidden="true" />
              <CountBadge count={wishlistCount} />
            </Link>

            <button
              type="button"
              onClick={openCart}
              aria-label={`Open shopping bag, ${cartCount} ${cartCount === 1 ? 'item' : 'items'}`}
              className={iconButton}
            >
              <ShoppingBag size={19} aria-hidden="true" />
              <CountBadge count={cartCount} />
            </button>

            {user?.role === 'ADMIN' && (
              <Link
                to="/admin"
                aria-label="Admin panel"
                title="Admin panel"
                className={cn(iconButton, 'hidden sm:grid')}
              >
                <ShieldCheck size={19} aria-hidden="true" />
              </Link>
            )}

            <Link
              to={user ? '/profile' : '/login'}
              aria-label={user ? `Your account, ${user.name}` : 'Sign in'}
              className={cn(iconButton, 'hidden md:grid')}
            >
              {user ? (
                <span className="grid h-7 w-7 place-items-center rounded-full bg-accent text-[11px] font-semibold text-accent-ink">
                  {user.name
                    .split(/\s+/)
                    .slice(0, 2)
                    .map((part) => part[0]?.toUpperCase())
                    .join('')}
                </span>
              ) : (
                <UserRound size={19} aria-hidden="true" />
              )}
            </Link>

            <button
              type="button"
              onClick={openMobileNav}
              aria-label="Open navigation menu"
              className={cn(iconButton, 'lg:hidden')}
            >
              <Menu size={20} aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </header>
  )
}

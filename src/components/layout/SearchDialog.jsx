import { useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Link, useNavigate } from 'react-router-dom'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ArrowRight, Search, X } from 'lucide-react'
import { useCatalog } from '@/hooks/useCatalog'
import { filterAndSortProducts } from '@/utils/productFilters'
import { formatPrice } from '@/utils/format'
import { useUiStore } from '@/context/uiStore'
import { useFocusTrap } from '@/hooks/useFocusTrap'
import { useLockBodyScroll } from '@/hooks/useLockBodyScroll'
import SmartImage from '@/components/common/SmartImage'

const SUGGESTED = ['Headphones', 'Watch', 'Desk', 'Backpack', 'Candle', 'Wellness']

/**
 * Inner panel is mounted only while the dialog is open, so its query state and
 * focus handling reset naturally each time it appears.
 */
function SearchPanel({ closeSearch }) {
  const navigate = useNavigate()
  const reduceMotion = useReducedMotion()
  const inputRef = useRef(null)
  const [query, setQuery] = useState('')
  const containerRef = useFocusTrap(true, closeSearch)
  const { products } = useCatalog()

  useEffect(() => {
    const timer = setTimeout(() => inputRef.current?.focus(), 80)
    return () => clearTimeout(timer)
  }, [])

  const results = useMemo(() => {
    const trimmed = query.trim()
    if (!trimmed) return products.filter((product) => product.badge === 'bestseller').slice(0, 4)
    return filterAndSortProducts(products, { search: trimmed, sort: 'featured' }).slice(0, 6)
  }, [query, products])

  const hasQuery = query.trim().length > 0

  const submit = (event) => {
    event.preventDefault()
    const trimmed = query.trim()
    closeSearch()
    navigate(trimmed ? `/shop?search=${encodeURIComponent(trimmed)}` : '/shop')
  }

  return (
    <div className="fixed inset-0 z-[92] flex items-start justify-center px-4 pt-20 sm:pt-28">
      <motion.div
        className="absolute inset-0 bg-black/[0.65] backdrop-blur-sm"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2 }}
        onClick={closeSearch}
        aria-hidden="true"
      />
      <motion.div
        ref={containerRef}
        role="dialog"
        aria-modal="true"
        aria-label="Search products"
        tabIndex={-1}
        initial={reduceMotion ? false : { opacity: 0, y: -14, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={reduceMotion ? undefined : { opacity: 0, y: -10, scale: 0.98 }}
        transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
        className="glass-strong relative z-10 flex max-h-[min(78vh,40rem)] w-full max-w-2xl flex-col overflow-hidden rounded-4xl shadow-lift outline-none"
      >
        <form
          onSubmit={submit}
          className="flex items-center gap-3 border-b border-line/10 px-5 py-4"
        >
          <Search size={19} className="shrink-0 text-muted" aria-hidden="true" />
          <label htmlFor="site-search" className="sr-only">
            Search products
          </label>
          <input
            ref={inputRef}
            id="site-search"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search products, categories, brands…"
            autoComplete="off"
            className="h-9 min-w-0 flex-1 border-0 bg-transparent p-0 text-base text-ink placeholder:text-muted/70 focus:outline-none focus:ring-0"
          />
          <button
            type="button"
            onClick={closeSearch}
            aria-label="Close search"
            className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-muted transition hover:bg-line/[0.08] hover:text-ink"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </form>

        <div className="flex-1 overflow-y-auto p-3 sm:p-4">
          <div className="flex flex-wrap items-center gap-2 px-2 pb-3">
            <span className="text-[11px] font-semibold normal-case tracking-normal text-muted">
              {hasQuery ? 'Quick search' : 'Try searching'}
            </span>
            {SUGGESTED.map((term) => (
              <button
                key={term}
                type="button"
                onClick={() => {
                  setQuery(term)
                  inputRef.current?.focus()
                }}
                className="rounded-full border border-line/[0.12] px-3 py-1 text-xs font-medium text-ink transition hover:border-accent/50 hover:bg-accent/10"
              >
                {term}
              </button>
            ))}
          </div>

          {results.length === 0 ? (
            <div className="px-3 py-10 text-center">
              <p className="font-display text-lg font-semibold text-ink">
                No matches for “{query.trim()}”
              </p>
              <p className="mt-1.5 text-sm text-muted">
                Try a broader term like “audio”, “home” or browse the full collection.
              </p>
            </div>
          ) : (
            <>
              <p className="px-3 pb-2 text-[11px] font-semibold normal-case tracking-normal text-muted">
                {hasQuery
                  ? `${results.length} ${results.length === 1 ? 'result' : 'results'}`
                  : 'Bestsellers'}
              </p>
              <ul className="space-y-1">
                {results.map((product) => (
                  <li key={product.id}>
                    <Link
                      to={`/product/${product.slug}`}
                      onClick={closeSearch}
                      className="flex items-center gap-4 rounded-2xl px-3 py-2.5 transition hover:bg-line/[0.06]"
                    >
                      <SmartImage
                        src={product.images[0]}
                        alt={product.name}
                        className="h-14 w-14 shrink-0 rounded-xl"
                        sizes="56px"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-ink">{product.name}</p>
                        <p className="truncate text-xs text-muted">
                          {product.brand} · {product.category}
                        </p>
                      </div>
                      <span className="shrink-0 text-sm font-semibold tabular-nums text-ink">
                        {formatPrice(product.price)}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-line/10 px-5 py-3.5">
          <span className="hidden text-xs text-muted sm:block">
            Press{' '}
            <kbd className="rounded-md border border-line/[0.15] bg-line/[0.05] px-1.5 py-0.5 font-sans text-[10px] font-semibold text-ink">
              Esc
            </kbd>{' '}
            to close
          </span>
          <button
            type="button"
            onClick={submit}
            className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-semibold text-accent-strong transition hover:bg-accent/10"
          >
            {hasQuery ? 'View all results' : 'Browse all products'}
            <ArrowRight size={15} aria-hidden="true" />
          </button>
        </div>
      </motion.div>
    </div>
  )
}

export default function SearchDialog() {
  const open = useUiStore((state) => state.searchOpen)
  const closeSearch = useUiStore((state) => state.closeSearch)
  useLockBodyScroll(open)

  return createPortal(
    <AnimatePresence>{open && <SearchPanel closeSearch={closeSearch} />}</AnimatePresence>,
    document.body
  )
}

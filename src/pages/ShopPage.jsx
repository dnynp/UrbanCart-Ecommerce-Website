import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import {
  ChevronDown,
  ChevronRight,
  LayoutGrid,
  List,
  Search,
  SearchX,
  SlidersHorizontal,
  X,
} from 'lucide-react'
import { useCatalog } from '@/hooks/useCatalog'
import {
  DEFAULT_FILTERS,
  SORT_OPTIONS,
  filterAndSortProducts,
  paginateProducts,
} from '@/utils/productFilters'
import { PRODUCTS_PER_PAGE } from '@/utils/constants'
import { formatPrice } from '@/utils/format'
import { useDebounce } from '@/hooks/useDebounce'
import { useDocumentMeta } from '@/hooks/useDocumentMeta'
import { cn } from '@/utils/cn'
import Button from '@/components/common/Button'
import Modal from '@/components/common/Modal'
import EmptyState from '@/components/common/EmptyState'
import Pagination from '@/components/common/Pagination'
import { ProductGridSkeleton } from '@/components/common/Skeleton'
import ProductFilters from '@/components/product/ProductFilters'
import ProductGrid from '@/components/product/ProductGrid'

const MAX_PRICE = 20000
const VALID_SORTS = new Set(SORT_OPTIONS.map((option) => option.value))
const PARAM_KEYS = {
  categories: 'category',
  brands: 'brand',
  minRating: 'rating',
  inStockOnly: 'stock',
}

function parseFilters(params, categoriesList, brands) {
  const sortParam = params.get('sort') || 'featured'
  const maxPriceParam = Number(params.get('maxPrice'))
  const ratingParam = Number(params.get('rating'))
  return {
    search: params.get('search') || '',
    categories: (params.get('category') || '')
      .split(',')
      .filter((entry) => categoriesList.includes(entry)),
    brands: (params.get('brand') || '').split(',').filter((entry) => brands.includes(entry)),
    maxPrice:
      Number.isFinite(maxPriceParam) && params.get('maxPrice')
        ? Math.min(MAX_PRICE, Math.max(0, maxPriceParam))
        : MAX_PRICE,
    minRating: [4.5, 4.8].includes(ratingParam) ? ratingParam : 0,
    inStockOnly: params.get('stock') === '1',
    sort: VALID_SORTS.has(sortParam) ? sortParam : 'featured',
  }
}

export default function ShopPage() {
  const { products, brands, categoriesList, loading, error, retry, usingFallback } = useCatalog()
  const [searchParams, setSearchParams] = useSearchParams()
  const filters = useMemo(
    () => parseFilters(searchParams, categoriesList, brands),
    [searchParams, categoriesList, brands]
  )
  const page = Math.max(1, Number(searchParams.get('page')) || 1)
  const view = searchParams.get('view') === 'list' ? 'list' : 'grid'

  const [searchInput, setSearchInput] = useState(filters.search)
  const [syncedSearch, setSyncedSearch] = useState(filters.search)
  const debouncedSearch = useDebounce(searchInput, 300)
  const [filtersOpen, setFiltersOpen] = useState(false)
  const [settledSignature, setSettledSignature] = useState(null)
  const firstLoad = useRef(true)
  const topRef = useRef(null)

  // Adjust the input during render when navigation changes the URL search
  // (e.g. header search) so we never need a syncing effect.
  if (syncedSearch !== filters.search) {
    setSyncedSearch(filters.search)
    setSearchInput(filters.search)
  }

  const singleCategory = filters.categories.length === 1 ? filters.categories[0] : null
  const title = singleCategory ? `${singleCategory} essentials` : 'The full collection'
  const description = singleCategory
    ? `Thoughtfully chosen ${singleCategory.toLowerCase()} pieces, tested in real life and built to be kept.`
    : 'Every piece in the UrbanCart edit, in one place. Search, refine and find something worth making room for.'

  useDocumentMeta({
    title: singleCategory ? `${singleCategory} essentials` : 'Shop all essentials',
    description:
      'Browse the full UrbanCart collection of audio, wearables, workspace, home, style and wellness essentials. Filter by category, brand, price and rating.',
  })

  const updateParams = (updates, { resetPage = true, replace = true } = {}) => {
    setSearchParams(
      (previous) => {
        const next = new URLSearchParams(previous)
        Object.entries(updates).forEach(([key, value]) => {
          // Filter state keys map to short, shareable URL parameter names.
          const paramKey = PARAM_KEYS[key] || key
          const isEmpty =
            value === '' ||
            value === null ||
            value === undefined ||
            (Array.isArray(value) && value.length === 0) ||
            (key === 'maxPrice' && Number(value) >= MAX_PRICE) ||
            (key === 'sort' && value === 'featured') ||
            (key === 'minRating' && Number(value) === 0) ||
            (key === 'inStockOnly' && !value)
          if (isEmpty) next.delete(paramKey)
          else next.set(paramKey, Array.isArray(value) ? value.join(',') : String(value))
        })
        if (resetPage) next.delete('page')
        return next
      },
      { replace }
    )
  }

  // Keep the URL in sync with the debounced search box.
  useEffect(() => {
    const next = debouncedSearch.trim()
    if (next !== filters.search) updateParams({ search: next })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearch])

  const signature = JSON.stringify([
    filters.search,
    filters.categories,
    filters.brands,
    filters.maxPrice,
    filters.minRating,
    filters.inStockOnly,
    filters.sort,
  ])

  // Short, deliberate loading state whenever the result set changes. The
  // skeleton is derived from whether the latest signature has settled yet.
  useEffect(() => {
    const delay = firstLoad.current ? 320 : 200
    firstLoad.current = false
    const timer = setTimeout(() => setSettledSignature(signature), delay)
    return () => clearTimeout(timer)
  }, [signature])

  const isLoading = loading || settledSignature !== signature

  const filtered = useMemo(() => filterAndSortProducts(products, filters), [products, filters])
  const paginated = useMemo(
    () => paginateProducts(filtered, page, PRODUCTS_PER_PAGE),
    [filtered, page]
  )
  const categoryCounts = useMemo(
    () =>
      [
        filters.search,
        filters.brands,
        filters.maxPrice,
        filters.minRating,
        filters.inStockOnly,
        filters.sort,
      ].join('|'),
    [
      filters.search,
      filters.brands,
      filters.maxPrice,
      filters.minRating,
      filters.inStockOnly,
      filters.sort,
    ]
  )

  useEffect(() => {
    if (page !== paginated.page) {
      updateParams(
        { page: paginated.page > 1 ? paginated.page : '' },
        { resetPage: false, replace: true }
      )
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, paginated.page])

  const handleFilterChange = (patch) => updateParams(patch)

  const clearFilters = () => {
    const next = new URLSearchParams()
    if (view === 'list') next.set('view', 'list')
    setSearchInput('')
    setSearchParams(next, { replace: true })
  }

  const changePage = (nextPage) => {
    updateParams({ page: nextPage > 1 ? nextPage : '' }, { resetPage: false })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const activeChips = []
  filters.categories.forEach((category) =>
    activeChips.push({
      key: `category-${category}`,
      label: category,
      remove: () =>
        handleFilterChange({
          categories: filters.categories.filter((entry) => entry !== category),
        }),
    })
  )
  filters.brands.forEach((brand) =>
    activeChips.push({
      key: `brand-${brand}`,
      label: brand,
      remove: () =>
        handleFilterChange({ brands: filters.brands.filter((entry) => entry !== brand) }),
    })
  )
  if (filters.maxPrice < MAX_PRICE) {
    activeChips.push({
      key: 'price',
      label: `Under ${formatPrice(filters.maxPrice)}`,
      remove: () => handleFilterChange({ maxPrice: MAX_PRICE }),
    })
  }
  if (filters.minRating > 0) {
    activeChips.push({
      key: 'rating',
      label: `${filters.minRating}+ stars`,
      remove: () => handleFilterChange({ minRating: 0 }),
    })
  }
  if (filters.inStockOnly) {
    activeChips.push({
      key: 'stock',
      label: 'In stock only',
      remove: () => handleFilterChange({ inStockOnly: false }),
    })
  }

  return (
    <div className="pb-6">
      <div ref={topRef} className="shell pb-8 pt-8 sm:pb-10 sm:pt-12">
        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-1.5 text-xs font-medium text-muted"
        >
          <Link to="/" className="transition hover:text-ink">
            Home
          </Link>
          <ChevronRight size={13} aria-hidden="true" />
          <span className="text-ink" aria-current="page">
            Shop
          </span>
        </nav>
        <div className="mt-6 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="eyebrow">
              <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
              {singleCategory ? `${singleCategory} collection` : 'Shop the edit'}
            </p>
            <h1 className="mt-3 text-4xl font-semibold leading-[1.02] sm:text-5xl">{title}</h1>
            <p className="mt-4 text-[15px] leading-7 text-muted sm:text-base">{description}</p>
          </div>
          <p className="text-sm text-muted lg:pb-1" aria-live="polite">
            {isLoading ? (
              'Finding the best matches…'
            ) : (
              <>
                Showing{' '}
                <span className="font-semibold text-ink">
                  {paginated.start}–{paginated.end}
                </span>{' '}
                of <span className="font-semibold text-ink">{paginated.total}</span>{' '}
                {paginated.total === 1 ? 'product' : 'products'}
              </>
            )}
          </p>
        </div>
      </div>

      <div className="shell grid gap-8 lg:grid-cols-[17rem_minmax(0,1fr)] xl:gap-10">
        {/* Desktop filters */}
        <aside className="hidden lg:block" aria-label="Product filters">
          <div className="glass sticky top-28 rounded-3xl p-6">
            <ProductFilters
              filters={filters}
              onChange={handleFilterChange}
              onClear={clearFilters}
              categories={categoriesList}
              brands={brands}
              maxPriceLimit={MAX_PRICE}
              idPrefix="desktop"
            />
          </div>
        </aside>

        <div className="min-w-0">
          {/* Toolbar */}
          <div className="glass mb-6 flex min-w-0 flex-col gap-3 rounded-3xl p-3 sm:flex-row sm:items-center">
            <div className="relative min-w-0 flex-1">
              <Search
                size={17}
                className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted"
                aria-hidden="true"
              />
              <label htmlFor="shop-search" className="sr-only">
                Search products
              </label>
              <input
                id="shop-search"
                type="search"
                value={searchInput}
                onChange={(event) => setSearchInput(event.target.value)}
                placeholder="Search products, brands or categories…"
                autoComplete="off"
                className="h-11 w-full rounded-2xl border border-line/10 bg-white/[0.04] pl-11 pr-10 text-sm text-ink transition placeholder:text-muted/70 focus:border-ink/40 focus:outline-none focus:ring-2 focus:ring-ink/15 [&::-webkit-search-cancel-button]:hidden"
              />
              {searchInput && (
                <button
                  type="button"
                  onClick={() => setSearchInput('')}
                  aria-label="Clear search"
                  className="absolute right-3 top-1/2 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-full text-muted transition hover:bg-line/[0.08] hover:text-ink"
                >
                  <X size={14} aria-hidden="true" />
                </button>
              )}
            </div>

            <div className="flex min-w-0 flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setFiltersOpen(true)}
                className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-2xl border border-line/[0.12] px-3 text-sm font-semibold text-ink transition hover:border-accent/40 sm:px-4 lg:hidden"
              >
                <SlidersHorizontal size={15} aria-hidden="true" />
                Filters
                {activeChips.length > 0 && (
                  <span className="grid h-5 min-w-5 place-items-center rounded-full bg-accent px-1 text-[10px] font-semibold text-accent-ink">
                    {activeChips.length}
                  </span>
                )}
              </button>

              <div className="relative min-w-0 flex-1 sm:flex-none">
                <label htmlFor="sort" className="sr-only">
                  Sort products
                </label>
                <select
                  id="sort"
                  value={filters.sort}
                  onChange={(event) => updateParams({ sort: event.target.value })}
                  className="h-11 w-full cursor-pointer appearance-none rounded-2xl border border-line/10 bg-white/[0.04] pl-4 pr-9 text-sm font-medium text-ink transition focus:border-ink/40 focus:outline-none focus:ring-2 focus:ring-ink/15 sm:w-auto"
                >
                  {SORT_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value} className="bg-surface text-ink">
                      {option.label}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  size={15}
                  className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-muted"
                  aria-hidden="true"
                />
              </div>

              <div
                className="flex h-11 items-center rounded-2xl border border-line/10 bg-white/[0.04] p-1"
                role="group"
                aria-label="Layout"
              >
                <button
                  type="button"
                  onClick={() => updateParams({ view: 'grid' }, { resetPage: false })}
                  aria-label="Grid view"
                  aria-pressed={view === 'grid'}
                  className={cn(
                    'grid h-9 w-9 place-items-center rounded-xl transition',
                    view === 'grid' ? 'bg-ink text-bg' : 'text-muted hover:text-ink'
                  )}
                >
                  <LayoutGrid size={16} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => updateParams({ view: 'list' }, { resetPage: false })}
                  aria-label="List view"
                  aria-pressed={view === 'list'}
                  className={cn(
                    'grid h-9 w-9 place-items-center rounded-xl transition',
                    view === 'list' ? 'bg-ink text-bg' : 'text-muted hover:text-ink'
                  )}
                >
                  <List size={17} aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>

          {/* Active chips */}
          {activeChips.length > 0 && (
            <div className="mb-6 flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold normal-case tracking-normal text-muted">
                Active
              </span>
              {activeChips.map((chip) => (
                <button
                  key={chip.key}
                  type="button"
                  onClick={chip.remove}
                  className="inline-flex items-center gap-1.5 rounded-full border border-line/[0.12] bg-white/[0.04] py-1.5 pl-3 pr-2 text-xs font-medium text-ink transition hover:border-accent/40 hover:bg-accent/10"
                >
                  {chip.label}
                  <X size={12} aria-hidden="true" />
                  <span className="sr-only">Remove filter</span>
                </button>
              ))}
              <button
                type="button"
                onClick={clearFilters}
                className="ml-1 text-xs font-semibold text-muted underline decoration-line/30 underline-offset-4 transition hover:text-ink"
              >
                Clear all
              </button>
            </div>
          )}

          {usingFallback && (
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line/15 bg-surface px-4 py-3">
              <p className="text-sm text-muted">
                <span className="font-medium text-ink">Showing the built-in collection.</span> The
                live catalogue could not be reached.
              </p>
              <Button variant="outline" size="sm" onClick={retry}>
                Try again
              </Button>
            </div>
          )}

          {/* Results */}
          {error && products.length === 0 ? (
            <EmptyState
              icon={SearchX}
              title="The collection could not be loaded"
              description={error}
              className="my-6"
              action={
                <Button variant="primary" onClick={retry}>
                  Try again
                </Button>
              }
            />
          ) : isLoading ? (
            <ProductGridSkeleton count={view === 'list' ? 4 : 6} />
          ) : paginated.items.length === 0 ? (
            <EmptyState
              icon={SearchX}
              title="No products match those filters"
              description="Try removing a filter or searching for something a little broader — the collection is only 25 pieces deep."
              className="my-6"
              action={
                <Button variant="primary" onClick={clearFilters}>
                  Clear all filters
                </Button>
              }
            />
          ) : (
            <>
              <ProductGrid
                key={`${categoryCounts}-${paginated.page}`}
                products={paginated.items}
                view={view}
              />
              <Pagination
                page={paginated.page}
                totalPages={paginated.totalPages}
                onChange={changePage}
              />
            </>
          )}
        </div>
      </div>

      <Modal
        open={filtersOpen}
        onClose={() => setFiltersOpen(false)}
        title="Refine your selection"
        description="Combine categories, brands, price and rating to narrow the edit."
        size="md"
        footer={
          <>
            <Button variant="outline" onClick={clearFilters} disabled={activeChips.length === 0}>
              Clear all
            </Button>
            <Button variant="primary" onClick={() => setFiltersOpen(false)}>
              Show {paginated.total} {paginated.total === 1 ? 'product' : 'products'}
            </Button>
          </>
        }
      >
        <ProductFilters
          filters={filters}
          onChange={handleFilterChange}
          onClear={clearFilters}
          categories={categoriesList}
          brands={brands}
          maxPriceLimit={MAX_PRICE}
          showHeader={false}
          idPrefix="mobile"
        />
      </Modal>
    </div>
  )
}

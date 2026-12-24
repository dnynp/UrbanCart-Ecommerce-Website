import { Check, RotateCcw, SlidersHorizontal } from 'lucide-react'
import { useCatalog } from '@/hooks/useCatalog'
import { cn } from '@/utils/cn'
import { formatPrice } from '@/utils/format'

const RATING_OPTIONS = [
  { value: 0, label: 'Any rating' },
  { value: 4.5, label: '4.5 & up' },
  { value: 4.8, label: '4.8 & up' },
]

function toggleInList(list, value) {
  return list.includes(value) ? list.filter((entry) => entry !== value) : [...list, value]
}

function CheckOption({ checked, onChange, label, meta, name }) {
  return (
    <label className="group flex cursor-pointer items-center justify-between gap-3">
      <span className="flex items-center gap-3">
        <input
          type="checkbox"
          name={name}
          checked={checked}
          onChange={onChange}
          className="peer sr-only"
        />
        <span
          aria-hidden="true"
          className="grid h-5 w-5 shrink-0 place-items-center rounded-md border border-line/20 bg-white/[0.04] text-transparent transition peer-checked:border-accent peer-checked:bg-accent peer-checked:text-accent-ink peer-focus-visible:ring-2 peer-focus-visible:ring-ink peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-bg"
        >
          <Check size={12} strokeWidth={3.2} />
        </span>
        <span className="text-sm text-muted transition group-hover:text-ink peer-checked:font-medium peer-checked:text-ink">
          {label}
        </span>
      </span>
      {meta !== undefined && <span className="text-xs tabular-nums text-muted/70">{meta}</span>}
    </label>
  )
}

export default function ProductFilters({
  filters,
  onChange,
  onClear,
  categories = [],
  brands = [],
  maxPriceLimit = 20000,
  showHeader = true,
  idPrefix = 'filters',
}) {
  const { counts } = useCatalog()
  const hasActiveFilters =
    filters.categories.length > 0 ||
    filters.brands.length > 0 ||
    filters.maxPrice < maxPriceLimit ||
    filters.minRating > 0 ||
    filters.inStockOnly

  return (
    <div className="space-y-6">
      {showHeader && (
        <div className="flex items-center justify-between gap-3">
          <h2 className="flex items-center gap-2 font-display text-base font-semibold tracking-tight text-ink">
            <SlidersHorizontal size={16} className="text-accent-strong" aria-hidden="true" />
            Filters
          </h2>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={onClear}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted transition hover:text-ink"
            >
              <RotateCcw size={12} aria-hidden="true" />
              Clear all
            </button>
          )}
        </div>
      )}

      <fieldset>
        <legend className="mb-3 text-[11px] font-semibold normal-case tracking-normal text-ink">
          Category
        </legend>
        <div className="space-y-2.5">
          {categories.map((category) => (
            <CheckOption
              key={category}
              name={`${idPrefix}-category`}
              label={category}
              meta={counts[category] ?? 0}
              checked={filters.categories.includes(category)}
              onChange={() => onChange({ categories: toggleInList(filters.categories, category) })}
            />
          ))}
        </div>
      </fieldset>

      <fieldset className="border-t border-line/10 pt-5">
        <legend className="mb-3 text-[11px] font-semibold normal-case tracking-normal text-ink">
          Brand
        </legend>
        <div className="grid grid-cols-2 gap-x-3 gap-y-2.5">
          {brands.map((brand) => (
            <CheckOption
              key={brand}
              name={`${idPrefix}-brand`}
              label={brand}
              checked={filters.brands.includes(brand)}
              onChange={() => onChange({ brands: toggleInList(filters.brands, brand) })}
            />
          ))}
        </div>
      </fieldset>

      <fieldset className="border-t border-line/10 pt-5">
        <legend className="mb-3 flex w-full items-center justify-between gap-3 text-[11px] font-semibold normal-case tracking-normal text-ink">
          <span>Max price</span>
          <span className="rounded-full bg-accent/10 px-2.5 py-1 text-[11px] font-semibold tracking-normal text-accent-strong">
            {filters.maxPrice >= maxPriceLimit
              ? 'Any price'
              : `Up to ${formatPrice(filters.maxPrice)}`}
          </span>
        </legend>
        <label htmlFor={`${idPrefix}-price`} className="sr-only">
          Maximum price
        </label>
        <input
          id={`${idPrefix}-price`}
          type="range"
          min={0}
          max={maxPriceLimit}
          step={500}
          value={filters.maxPrice}
          onChange={(event) => onChange({ maxPrice: Number(event.target.value) })}
          className="price-range h-6 w-full cursor-pointer touch-manipulation appearance-none bg-transparent"
          aria-valuetext={
            filters.maxPrice >= maxPriceLimit
              ? 'Any price'
              : `Up to ${formatPrice(filters.maxPrice)}`
          }
        />
        <div className="mt-2 flex justify-between text-[11px] tabular-nums text-muted">
          <span>₹0</span>
          <span>{formatPrice(maxPriceLimit)}</span>
        </div>
      </fieldset>

      <fieldset className="border-t border-line/10 pt-5">
        <legend className="mb-3 text-[11px] font-semibold normal-case tracking-normal text-ink">
          Rating
        </legend>
        <div className="flex flex-wrap gap-2">
          {RATING_OPTIONS.map((option) => {
            const active = filters.minRating === option.value
            return (
              <label key={option.value} className="cursor-pointer">
                <input
                  type="radio"
                  name={`${idPrefix}-rating`}
                  value={option.value}
                  checked={active}
                  onChange={() => onChange({ minRating: option.value })}
                  className="peer sr-only"
                />
                <span
                  className={cn(
                    'inline-flex h-9 items-center rounded-full border px-3.5 text-xs font-semibold transition peer-focus-visible:ring-2 peer-focus-visible:ring-ink peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-bg',
                    active
                      ? 'border-accent bg-accent text-accent-ink'
                      : 'border-line/[0.12] text-muted hover:border-line/25 hover:text-ink'
                  )}
                >
                  {option.label}
                </span>
              </label>
            )
          })}
        </div>
      </fieldset>

      <div className="border-t border-line/10 pt-5">
        <CheckOption
          name={`${idPrefix}-stock`}
          label="In stock only"
          checked={filters.inStockOnly}
          onChange={() => onChange({ inStockOnly: !filters.inStockOnly })}
        />
      </div>

      {!showHeader && hasActiveFilters && (
        <button
          type="button"
          onClick={onClear}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted transition hover:text-ink"
        >
          <RotateCcw size={12} aria-hidden="true" />
          Clear all filters
        </button>
      )}
    </div>
  )
}

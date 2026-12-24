import { ChevronLeft, ChevronRight } from 'lucide-react'
import { getPageNumbers } from '@/utils/productFilters'
import { cn } from '@/utils/cn'

export default function Pagination({ page, totalPages, onChange }) {
  if (totalPages <= 1) return null
  const pages = getPageNumbers(page, totalPages)

  const base =
    'grid h-10 min-w-10 place-items-center rounded-lg px-3 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink disabled:cursor-not-allowed disabled:opacity-35'

  return (
    <nav className="mt-12 flex items-center justify-center gap-2" aria-label="Product pagination">
      <button
        type="button"
        onClick={() => onChange(page - 1)}
        disabled={page <= 1}
        aria-label="Previous page"
        className={cn(base, 'border border-line/[0.12] text-ink hover:bg-line/[0.06]')}
      >
        <ChevronLeft size={17} aria-hidden="true" />
      </button>
      {pages.map((entry, index) =>
        entry === 'ellipsis' ? (
          <span key={`ellipsis-${index}`} className="px-1 text-sm text-muted" aria-hidden="true">
            …
          </span>
        ) : (
          <button
            key={entry}
            type="button"
            onClick={() => onChange(entry)}
            aria-label={`Page ${entry}`}
            aria-current={entry === page ? 'page' : undefined}
            className={cn(
              base,
              entry === page
                ? 'bg-accent text-accent-ink shadow-[0_10px_26px_-12px_rgb(var(--accent)/0.8)]'
                : 'border border-line/[0.12] text-ink hover:bg-line/[0.06]'
            )}
          >
            {entry}
          </button>
        )
      )}
      <button
        type="button"
        onClick={() => onChange(page + 1)}
        disabled={page >= totalPages}
        aria-label="Next page"
        className={cn(base, 'border border-line/[0.12] text-ink hover:bg-line/[0.06]')}
      >
        <ChevronRight size={17} aria-hidden="true" />
      </button>
    </nav>
  )
}

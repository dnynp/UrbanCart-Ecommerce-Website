import { cn } from '@/utils/cn'
import { discountPercent, formatPrice } from '@/utils/format'

const sizes = {
  sm: 'text-sm',
  md: 'text-base',
  lg: 'text-2xl',
  xl: 'text-3xl sm:text-4xl',
}

export default function Price({ price, compareAtPrice, size = 'md', showSave = false, className }) {
  const saving = discountPercent(price, compareAtPrice)
  return (
    <span className={cn('inline-flex flex-wrap items-baseline gap-x-2 gap-y-1', className)}>
      <span className={cn('font-display font-semibold tracking-tight text-ink', sizes[size])}>
        {formatPrice(price)}
      </span>
      {saving > 0 && (
        <span
          className={cn(
            'text-muted line-through',
            size === 'xl' || size === 'lg' ? 'text-base' : 'text-sm'
          )}
        >
          <span className="sr-only">Original price </span>
          {formatPrice(compareAtPrice)}
        </span>
      )}
      {showSave && saving > 0 && (
        <span className="rounded-full bg-accent/[0.15] px-2 py-0.5 text-[11px] font-semibold text-accent-strong">
          Save {saving}%
        </span>
      )}
    </span>
  )
}

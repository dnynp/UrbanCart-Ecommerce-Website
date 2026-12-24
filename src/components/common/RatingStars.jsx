import { Star } from 'lucide-react'
import { cn } from '@/utils/cn'

export default function RatingStars({ rating = 0, count, size = 14, showValue = true, className }) {
  const clamped = Math.max(0, Math.min(5, Number(rating) || 0))
  const percent = (clamped / 5) * 100
  return (
    <span className={cn('inline-flex items-center gap-1.5', className)}>
      <span
        className="relative inline-flex shrink-0"
        role="img"
        aria-label={`Rated ${clamped.toFixed(1)} out of 5${typeof count === 'number' ? ` from ${count} reviews` : ''}`}
      >
        <span className="flex gap-0.5 text-line/20">
          {[0, 1, 2, 3, 4].map((index) => (
            <Star key={index} size={size} strokeWidth={1.5} aria-hidden="true" />
          ))}
        </span>
        <span
          className="absolute inset-0 flex gap-0.5 overflow-hidden text-pop"
          style={{ width: `${percent}%` }}
          aria-hidden="true"
        >
          {[0, 1, 2, 3, 4].map((index) => (
            <Star
              key={index}
              size={size}
              strokeWidth={1.5}
              fill="currentColor"
              className="shrink-0"
            />
          ))}
        </span>
      </span>
      {showValue && (
        <span className="text-xs font-medium text-muted" aria-hidden="true">
          {clamped.toFixed(1)}
          {typeof count === 'number' && (
            <span className="text-muted/70"> ({count.toLocaleString('en-IN')})</span>
          )}
        </span>
      )}
    </span>
  )
}

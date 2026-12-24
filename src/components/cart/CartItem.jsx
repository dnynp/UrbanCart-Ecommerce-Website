import { Link } from 'react-router-dom'
import { Trash2 } from 'lucide-react'
import SmartImage from '@/components/common/SmartImage'
import QuantityStepper from '@/components/common/QuantityStepper'
import { formatPrice } from '@/utils/format'

export default function CartItem({ line, onQuantityChange, onRemove, compact = false }) {
  const variantParts = [line.color, line.size ? `Size ${line.size}` : null].filter(Boolean)

  if (compact) {
    return (
      <div className="flex gap-3">
        <Link to={`/product/${line.slug}`} className="shrink-0" aria-label={`View ${line.name}`}>
          <SmartImage
            src={line.image}
            alt={line.name}
            className="h-20 w-20 rounded-2xl"
            sizes="80px"
          />
        </Link>
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="text-[10px] font-semibold normal-case tracking-normal text-muted">
                {line.brand}
              </p>
              <Link
                to={`/product/${line.slug}`}
                className="mt-0.5 block truncate text-sm font-semibold text-ink hover:text-accent-strong"
              >
                {line.name}
              </Link>
              {variantParts.length > 0 && (
                <p className="mt-0.5 truncate text-xs text-muted">{variantParts.join(' · ')}</p>
              )}
            </div>
            <p className="shrink-0 text-sm font-semibold tabular-nums text-ink">
              {formatPrice(line.lineTotal)}
            </p>
          </div>
          <div className="mt-2 flex items-center justify-between gap-2">
            <QuantityStepper
              value={line.quantity}
              onChange={(value) => onQuantityChange(line.key, value)}
              max={line.maxQuantity}
              size="sm"
              label={`${line.name} quantity`}
            />
            <button
              type="button"
              onClick={() => onRemove(line.key)}
              aria-label={`Remove ${line.name} from bag`}
              className="grid h-8 w-8 place-items-center rounded-full text-muted transition hover:bg-red-500/10 hover:text-red-400"
            >
              <Trash2 size={15} aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="surface-card flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:gap-5 sm:p-5">
      <Link to={`/product/${line.slug}`} className="shrink-0" aria-label={`View ${line.name}`}>
        <SmartImage
          src={line.image}
          alt={line.name}
          className="aspect-square w-full rounded-2xl sm:h-28 sm:w-28"
          sizes="(min-width: 640px) 112px, 100vw"
        />
      </Link>
      <div className="flex min-w-0 flex-1 flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold normal-case tracking-normal text-muted">
            {line.brand}
          </p>
          <Link
            to={`/product/${line.slug}`}
            className="mt-1 block font-display text-lg font-semibold text-ink transition hover:text-accent-strong"
          >
            {line.name}
          </Link>
          {variantParts.length > 0 && (
            <p className="mt-1 text-sm text-muted">{variantParts.join(' · ')}</p>
          )}
          <p className="mt-2 text-sm text-muted">
            {formatPrice(line.price)} <span className="text-muted/70">each</span>
          </p>
        </div>
        <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end sm:gap-3">
          <div className="flex items-center gap-3">
            <QuantityStepper
              value={line.quantity}
              onChange={(value) => onQuantityChange(line.key, value)}
              max={line.maxQuantity}
              label={`${line.name} quantity`}
            />
            <button
              type="button"
              onClick={() => onRemove(line.key)}
              aria-label={`Remove ${line.name} from bag`}
              className="grid h-10 w-10 place-items-center rounded-full text-muted transition hover:bg-red-500/10 hover:text-red-400"
            >
              <Trash2 size={17} aria-hidden="true" />
            </button>
          </div>
          <p className="font-display text-lg font-semibold tabular-nums text-ink">
            {formatPrice(line.lineTotal)}
          </p>
        </div>
      </div>
    </div>
  )
}

import { cn } from '@/utils/cn'
import { formatPrice } from '@/utils/format'

function Row({ label, value, hint, strong = false, accent = false }) {
  return (
    <div
      className={cn(
        'flex items-start justify-between gap-4',
        strong ? 'border-t border-line/10 pt-4 text-base' : 'text-sm'
      )}
    >
      <dt className={cn(strong ? 'font-semibold text-ink' : 'text-muted')}>
        {label}
        {hint && <span className="block text-xs font-normal text-muted/80">{hint}</span>}
      </dt>
      <dd
        className={cn(
          'shrink-0 tabular-nums',
          strong
            ? 'font-display text-xl font-semibold tracking-tight text-ink'
            : 'font-medium text-ink',
          accent && 'text-accent-strong'
        )}
      >
        {value}
      </dd>
    </div>
  )
}

export default function OrderSummary({ totals, children, className, footerNote }) {
  return (
    <div className={cn('space-y-5', className)}>
      <dl className="space-y-3.5">
        <Row
          label={`Subtotal (${totals.itemCount} ${totals.itemCount === 1 ? 'item' : 'items'})`}
          value={formatPrice(totals.subtotal)}
        />
        {totals.discount > 0 && (
          <Row
            label={`Discount${totals.couponCode ? ` · ${totals.couponCode}` : ''}`}
            value={`−${formatPrice(totals.discount)}`}
            accent
          />
        )}
        <Row
          label="Shipping"
          hint={totals.shippingMethod === 'express' ? 'Express delivery' : 'Standard delivery'}
          value={totals.shipping === 0 ? 'Free' : formatPrice(totals.shipping)}
          accent={totals.shipping === 0}
        />
        <Row label="GST" hint="18% · charged at checkout" value={formatPrice(totals.tax)} />
        <Row label="Total" value={formatPrice(totals.total)} strong />
      </dl>
      {children}
      <p className="text-xs leading-5 text-muted">
        {footerNote ||
          'Prices include GST where applicable; shipping and GST are shown at checkout. No real payment is processed in this storefront.'}
      </p>
    </div>
  )
}

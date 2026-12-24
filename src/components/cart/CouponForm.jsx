import { useState } from 'react'
import { CheckCircle2, TicketPercent, X } from 'lucide-react'
import { useCartStore } from '@/context/cartStore'
import { COUPON_LIST, validateCoupon } from '@/utils/coupons'
import { cn } from '@/utils/cn'

export default function CouponForm({ subtotal, className }) {
  const couponCode = useCartStore((state) => state.couponCode)
  const applyCoupon = useCartStore((state) => state.applyCoupon)
  const removeCoupon = useCartStore((state) => state.removeCoupon)
  const cartError = useCartStore((state) => state.error)
  const [code, setCode] = useState('')
  const [message, setMessage] = useState(null)

  const activeValidation = couponCode ? validateCoupon(couponCode, subtotal) : null
  const appliedCoupon = activeValidation?.valid ? activeValidation.coupon : null

  const tryApply = (value) => {
    const result = applyCoupon(value)
    setMessage(result.valid ? null : { type: 'error', text: result.message })
    if (result.valid) setCode('')
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    tryApply(code)
  }

  return (
    <div className={cn('rounded-3xl border border-line/10 bg-white/[0.04] p-4 sm:p-5', className)}>
      {appliedCoupon ? (
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-accent/10 text-accent-strong">
              <CheckCircle2 size={17} aria-hidden="true" />
            </span>
            <div>
              <p className="text-sm font-semibold text-ink">
                {appliedCoupon.code} applied
                <span className="ml-2 font-normal text-muted">— {appliedCoupon.label}</span>
              </p>
              <p className="mt-0.5 text-xs text-muted">
                The discount is reflected in your total below.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              removeCoupon()
              setMessage(null)
            }}
            aria-label={`Remove coupon ${appliedCoupon.code}`}
            className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-muted transition hover:bg-line/[0.08] hover:text-ink"
          >
            <X size={15} aria-hidden="true" />
          </button>
        </div>
      ) : (
        <>
          <form onSubmit={handleSubmit} noValidate>
            <label
              htmlFor="coupon-code"
              className="mb-2 flex items-center gap-2 text-xs font-semibold normal-case tracking-normal text-muted"
            >
              <TicketPercent size={14} aria-hidden="true" />
              Gift card or coupon
            </label>
            <div className="flex gap-2">
              <input
                id="coupon-code"
                name="coupon"
                value={code}
                onChange={(event) => {
                  setCode(event.target.value)
                  if (message) setMessage(null)
                }}
                placeholder="Enter code"
                autoComplete="off"
                maxLength={24}
                aria-invalid={message?.type === 'error' || undefined}
                aria-describedby={message ? 'coupon-message' : undefined}
                className="field flex-1 normal-case placeholder:normal-case"
              />
              <button
                type="submit"
                className="h-[46px] shrink-0 rounded-2xl border border-line/[0.15] px-5 text-sm font-semibold text-ink transition hover:border-accent/50 hover:bg-accent/10"
              >
                Apply
              </button>
            </div>
          </form>
          {couponCode && activeValidation && !activeValidation.valid && (
            <p
              id="coupon-message"
              className="mt-2 text-xs font-medium text-pop"
              role="status"
            >
              {activeValidation.message}{' '}
              <button
                type="button"
                onClick={removeCoupon}
                className="underline underline-offset-2 hover:text-ink"
              >
                Remove {couponCode}
              </button>
            </p>
          )}
          {message?.type === 'error' && (
            <p id="coupon-message" className="mt-2 text-xs font-medium text-red-400" role="alert">
              {message.text}
            </p>
          )}
          {!message && cartError && (
            <p id="coupon-message" className="mt-2 text-xs font-medium text-red-400" role="alert">
              {cartError}
            </p>
          )}
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-medium normal-case tracking-wider text-muted">
              Demo codes:
            </span>
            {COUPON_LIST.map((coupon) => (
              <button
                key={coupon.code}
                type="button"
                onClick={() => tryApply(coupon.code)}
                title={coupon.label}
                className="rounded-full border border-line/[0.12] px-2.5 py-1 text-[11px] font-semibold tracking-wide text-ink transition hover:border-accent/50 hover:bg-accent/10"
              >
                {coupon.code}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  )
}

import { Link, useParams } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import {
  ArrowRight,
  Check,
  CheckCircle2,
  CreditCard,
  Mail,
  MapPin,
  PackageSearch,
  Truck,
} from 'lucide-react'
import { useOrderStore } from '@/context/orderStore'
import { formatDate, formatPrice } from '@/utils/format'
import { useDocumentMeta } from '@/hooks/useDocumentMeta'
import { buttonStyles } from '@/utils/buttonStyles'
import EmptyState from '@/components/common/EmptyState'
import SmartImage from '@/components/common/SmartImage'
import OrderSummary from '@/components/cart/OrderSummary'
import PageLoader from '@/components/common/PageLoader'
import { DEMO_MODE } from '@/services/runtime'

export default function OrderSuccessPage() {
  const { orderId } = useParams()
  const order = useOrderStore((state) => state.orders.find((entry) => entry.id === orderId))
  const loadOrder = useOrderStore((state) => state.loadOrder)
  const reduceMotion = useReducedMotion()
  const [resolving, setResolving] = useState(!DEMO_MODE)

  useEffect(() => {
    let cancelled = false
    if (!DEMO_MODE) {
      loadOrder(orderId).finally(() => {
        if (!cancelled) setResolving(false)
      })
    }
    return () => {
      cancelled = true
    }
  }, [orderId, loadOrder])

  useDocumentMeta({
    title: order ? `Order ${order.orderNumber || order.id} confirmed` : 'Order not found',
    description:
      'Your UrbanCart order confirmation. Payment is handled by the sandbox provider and nothing is charged.',
  })

  if (resolving && (!order || order.summary)) {
    return <PageLoader />
  }

  if (!order) {
    return (
      <div className="shell py-20 sm:py-28">
        <EmptyState
          icon={PackageSearch}
          title="We couldn't find that order"
          description="Demo orders are stored in this browser only. It may have been placed in another browser or cleared from storage."
          action={
            <>
              <Link to="/shop" className={buttonStyles({ variant: 'primary', size: 'lg' })}>
                Continue shopping
              </Link>
              <Link to="/profile" className={buttonStyles({ variant: 'outline', size: 'lg' })}>
                View profile
              </Link>
            </>
          }
        />
      </div>
    )
  }

  const itemCount = order.items.reduce((sum, item) => sum + item.quantity, 0)
  const totalsForSummary = {
    ...order.totals,
    itemCount,
    shippingMethod: order.shippingMethod.id,
  }

  return (
    <div className="shell pb-8 pt-10 sm:pt-16">
      <div className="mx-auto max-w-2xl text-center">
        <motion.div
          initial={reduceMotion ? false : { scale: 0.6, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
          className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-accent text-accent-ink shadow-[0_20px_60px_-18px_rgb(var(--accent)/0.9)]"
        >
          <Check size={36} strokeWidth={2.6} aria-hidden="true" />
        </motion.div>
        <p className="eyebrow mt-7 justify-center">
          <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
          Demo order confirmed
        </p>
        <h1 className="mt-3 text-4xl font-semibold leading-[1.02] sm:text-5xl">
          Thank you, {order.customer.firstName}.
        </h1>
        <p className="mx-auto mt-5 max-w-xl text-[15px] leading-7 text-muted sm:text-base">
          Your demo order <span className="font-semibold text-ink">{order.id}</span> is confirmed.
          This is a simulated storefront — no payment was taken, no confirmation email was sent and
          nothing will be shipped.
        </p>
        <div className="mt-6 inline-flex flex-wrap items-center justify-center gap-x-4 gap-y-1 rounded-full border border-line/[0.12] bg-white/[0.04] px-5 py-2.5 text-xs text-muted">
          <span>
            Placed <span className="font-semibold text-ink">{formatDate(order.createdAt)}</span>
          </span>
          <span className="hidden h-3 w-px bg-line/20 sm:block" aria-hidden="true" />
          <span>
            {itemCount} {itemCount === 1 ? 'item' : 'items'} ·{' '}
            <span className="font-semibold text-ink">{formatPrice(order.totals.total)}</span>
          </span>
        </div>
      </div>

      <div className="mx-auto mt-12 grid max-w-5xl items-start gap-6 lg:grid-cols-[1.35fr_1fr]">
        <section className="surface-card overflow-hidden" aria-labelledby="order-items-heading">
          <div className="border-b border-line/10 px-6 py-5 sm:px-7">
            <h2 id="order-items-heading" className="text-xl font-semibold">
              Order details
            </h2>
            <p className="mt-1 text-sm text-muted">Reference {order.id}</p>
          </div>
          <ul className="divide-y divide-line/10 px-6 sm:px-7">
            {order.items.map((item) => (
              <li
                key={`${item.productId}-${item.color}-${item.size}`}
                className="flex items-center gap-4 py-4"
              >
                <Link
                  to={`/product/${item.slug}`}
                  className="shrink-0"
                  aria-label={`View ${item.name}`}
                >
                  <SmartImage
                    src={item.image}
                    alt={item.name}
                    className="h-16 w-16 rounded-2xl"
                    sizes="64px"
                  />
                </Link>
                <div className="min-w-0 flex-1">
                  <Link
                    to={`/product/${item.slug}`}
                    className="block truncate text-sm font-semibold text-ink transition hover:text-accent-strong"
                  >
                    {item.name}
                  </Link>
                  <p className="mt-0.5 truncate text-xs text-muted">
                    {[item.color, item.size ? `Size ${item.size}` : null, `Qty ${item.quantity}`]
                      .filter(Boolean)
                      .join(' · ')}
                  </p>
                </div>
                <span className="shrink-0 text-sm font-semibold tabular-nums text-ink">
                  {formatPrice(item.price * item.quantity)}
                </span>
              </li>
            ))}
          </ul>
          <div className="border-t border-line/10 bg-white/[0.03] px-6 py-6 sm:px-7">
            <OrderSummary
              totals={totalsForSummary}
              footerNote="Demo totals only. No payment was processed and no tax is remitted."
            />
          </div>
        </section>

        <div className="space-y-5">
          <section className="surface-card p-6 sm:p-7" aria-labelledby="order-delivery-heading">
            <h2 id="order-delivery-heading" className="text-lg font-semibold">
              Delivery & payment
            </h2>
            <dl className="mt-5 space-y-5 text-sm">
              <div className="flex gap-3.5">
                <MapPin size={18} className="mt-0.5 shrink-0 text-accent-strong" aria-hidden="true" />
                <div>
                  <dt className="text-xs font-semibold normal-case tracking-normal text-muted">
                    Shipping to
                  </dt>
                  <dd className="mt-1 leading-6 text-ink">
                    {order.customer.firstName} {order.customer.lastName}
                    <br />
                    {order.shippingAddress.address1}
                    {order.shippingAddress.address2 ? `, ${order.shippingAddress.address2}` : ''}
                    <br />
                    {order.shippingAddress.city}, {order.shippingAddress.region}{' '}
                    {order.shippingAddress.postalCode}
                    <br />
                    {order.shippingAddress.country}
                  </dd>
                </div>
              </div>
              <div className="flex gap-3.5">
                <Truck size={18} className="mt-0.5 shrink-0 text-accent-strong" aria-hidden="true" />
                <div>
                  <dt className="text-xs font-semibold normal-case tracking-normal text-muted">
                    Delivery method
                  </dt>
                  <dd className="mt-1 leading-6 text-ink">{order.shippingMethod.name}</dd>
                  <dd className="text-xs leading-5 text-muted">
                    {order.shippingMethod.description}
                  </dd>
                </div>
              </div>
              <div className="flex gap-3.5">
                <CreditCard size={18} className="mt-0.5 shrink-0 text-accent-strong" aria-hidden="true" />
                <div>
                  <dt className="text-xs font-semibold normal-case tracking-normal text-muted">
                    Payment method
                  </dt>
                  <dd className="mt-1 leading-6 text-ink">{order.paymentMethod.label}</dd>
                  <dd className="text-xs leading-5 text-muted">Simulated — no charge was made.</dd>
                </div>
              </div>
              <div className="flex gap-3.5">
                <Mail size={18} className="mt-0.5 shrink-0 text-accent-strong" aria-hidden="true" />
                <div>
                  <dt className="text-xs font-semibold normal-case tracking-normal text-muted">
                    Contact
                  </dt>
                  <dd className="mt-1 break-all leading-6 text-ink">{order.customer.email}</dd>
                </div>
              </div>
            </dl>
          </section>

          <div className="rounded-3xl border border-accent/25 bg-accent/[0.07] p-5 text-sm leading-6 text-ink/90">
            <p className="flex items-start gap-2.5">
              <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-accent-strong" aria-hidden="true" />
              <span>
                <span className="font-semibold">This is a demo order.</span> It lives in this
                browser&apos;s local storage and can be revisited from your profile.
              </span>
            </p>
          </div>

          <div className="grid gap-2.5">
            <Link
              to="/shop"
              className={buttonStyles({ variant: 'primary', size: 'lg', className: 'w-full' })}
            >
              Continue shopping
              <ArrowRight size={17} aria-hidden="true" />
            </Link>
            <Link
              to="/profile"
              className={buttonStyles({ variant: 'outline', className: 'w-full' })}
            >
              View profile & orders
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}

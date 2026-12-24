import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, ArrowRight, Lock, ShoppingBag, Trash2, Truck } from 'lucide-react'
import { useCartStore } from '@/context/cartStore'
import { buildCartLines } from '@/utils/cart'
import { calculateCartTotals } from '@/utils/pricing'
import { formatPrice } from '@/utils/format'
import { FREE_SHIPPING_THRESHOLD } from '@/utils/constants'
import { toast } from '@/context/toastStore'
import { useDocumentMeta } from '@/hooks/useDocumentMeta'
import { buttonStyles } from '@/utils/buttonStyles'
import ConfirmDialog from '@/components/common/ConfirmDialog'
import EmptyState from '@/components/common/EmptyState'
import CouponForm from '@/components/cart/CouponForm'
import OrderSummary from '@/components/cart/OrderSummary'
import CartItem from '@/components/cart/CartItem'

export default function CartPage() {
  useDocumentMeta({
    title: 'Your bag',
    description:
      'Review the items in your UrbanCart bag, adjust quantities and apply a demo coupon before checkout.',
  })

  const items = useCartStore((state) => state.items)
  const couponCode = useCartStore((state) => state.couponCode)
  const updateQuantity = useCartStore((state) => state.updateQuantity)
  const removeItem = useCartStore((state) => state.removeItem)
  const clearCart = useCartStore((state) => state.clearCart)
  const [confirmClear, setConfirmClear] = useState(false)

  const lines = useMemo(() => buildCartLines(items), [items])
  const totals = useMemo(
    () => calculateCartTotals({ items: lines, couponCode }),
    [lines, couponCode]
  )

  const handleRemove = (key) => {
    const line = lines.find((entry) => entry.key === key)
    removeItem(key)
    if (line) toast.info('Removed from bag', `${line.name} was removed from your bag.`)
  }

  const handleClear = () => {
    clearCart()
    setConfirmClear(false)
    toast.info('Bag cleared', 'All items were removed from your bag.')
  }

  return (
    <div className="shell pb-8 pt-8 sm:pt-12">
      <nav
        aria-label="Breadcrumb"
        className="flex items-center gap-1.5 text-xs font-medium text-muted"
      >
        <Link to="/" className="transition hover:text-ink">
          Home
        </Link>
        <span aria-hidden="true">/</span>
        <span className="text-ink" aria-current="page">
          Bag
        </span>
      </nav>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow">
            <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
            Almost yours
          </p>
          <h1 className="mt-3 text-4xl font-semibold leading-[1.02] sm:text-5xl">
            Your bag {lines.length > 0 && <span className="text-muted">({totals.itemCount})</span>}
          </h1>
        </div>
        {lines.length > 0 && (
          <button
            type="button"
            onClick={() => setConfirmClear(true)}
            className="inline-flex w-fit items-center gap-2 py-2 text-sm font-medium text-muted transition hover:text-red-400"
          >
            <Trash2 size={15} aria-hidden="true" />
            Clear bag
          </button>
        )}
      </div>

      {lines.length === 0 ? (
        <div className="py-16 sm:py-24">
          <EmptyState
            icon={ShoppingBag}
            title="Your bag is feeling light"
            description="Nothing here yet — but the collection is small, considered and waiting. Start with a bestseller or browse everything."
            action={
              <>
                <Link to="/shop" className={buttonStyles({ variant: 'primary', size: 'lg' })}>
                  Shop the collection
                  <ArrowRight size={17} aria-hidden="true" />
                </Link>
                <Link to="/wishlist" className={buttonStyles({ variant: 'outline', size: 'lg' })}>
                  View wishlist
                </Link>
              </>
            }
          />
        </div>
      ) : (
        <div className="mt-10 grid grid-cols-1 items-start gap-8 lg:grid-cols-[minmax(0,1fr)_23rem] xl:gap-10">
          <div>
            <div className="glass mb-5 rounded-3xl p-4 sm:p-5">
              <div className="flex items-start gap-3">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-accent/10 text-accent-strong">
                  <Truck size={17} aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1">
                  {totals.shipping === 0 ? (
                    <p className="text-sm font-semibold text-ink">
                      Complimentary shipping unlocked
                      <span className="ml-1 font-normal text-muted">— your order ships free.</span>
                    </p>
                  ) : (
                    <p className="text-sm text-muted">
                      You&apos;re{' '}
                      <span className="font-semibold text-ink">
                        {formatPrice(totals.freeShippingRemaining)}
                      </span>{' '}
                      away from complimentary standard shipping on orders over{' '}
                      {formatPrice(FREE_SHIPPING_THRESHOLD)}.
                    </p>
                  )}
                  <div
                    className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-line/10"
                    role="progressbar"
                    aria-label="Progress towards free shipping"
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={totals.shipping === 0 ? 100 : totals.freeShippingProgress}
                  >
                    <div
                      className="h-full rounded-full bg-accent transition-[width] duration-500"
                      style={{
                        width: `${totals.shipping === 0 ? 100 : totals.freeShippingProgress}%`,
                      }}
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <AnimatePresence initial={false}>
                {lines.map((line) => (
                  <motion.div
                    key={line.key}
                    layout
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.98 }}
                    transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <CartItem
                      line={line}
                      onQuantityChange={updateQuantity}
                      onRemove={handleRemove}
                    />
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>

            <div className="mt-6">
              <Link
                to="/shop"
                className="inline-flex items-center gap-2 py-2 text-sm font-semibold text-muted transition hover:text-ink"
              >
                <ArrowLeft size={16} aria-hidden="true" />
                Continue shopping
              </Link>
            </div>
          </div>

          <aside
            className="glass sticky top-28 rounded-4xl p-5 sm:p-6"
            aria-labelledby="cart-summary-heading"
          >
            <h2 id="cart-summary-heading" className="text-xl font-semibold">
              Order summary
            </h2>
            <OrderSummary totals={totals} className="mt-5">
              <CouponForm subtotal={totals.subtotal} />
            </OrderSummary>
            <Link
              to="/checkout"
              className={buttonStyles({ variant: 'primary', size: 'lg', className: 'mt-6 w-full' })}
            >
              Proceed to checkout
              <ArrowRight size={17} aria-hidden="true" />
            </Link>
            <p className="mt-3 flex items-center justify-center gap-1.5 text-xs text-muted">
              <Lock size={12} aria-hidden="true" />
              Demo checkout · no real payment is taken
            </p>
          </aside>
        </div>
      )}

      <ConfirmDialog
        open={confirmClear}
        onClose={() => setConfirmClear(false)}
        onConfirm={handleClear}
        title="Clear your bag?"
        description="This removes every item from your bag. Your wishlist and saved details stay untouched."
        confirmLabel="Clear bag"
        cancelLabel="Keep items"
      />
    </div>
  )
}

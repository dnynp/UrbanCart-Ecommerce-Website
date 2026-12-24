import { useMemo } from 'react'
import { createPortal } from 'react-dom'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ArrowRight, ShoppingBag, X } from 'lucide-react'
import { useCartStore } from '@/context/cartStore'
import { useUiStore } from '@/context/uiStore'
import { buildCartLines } from '@/utils/cart'
import { calculateCartTotals } from '@/utils/pricing'
import { formatPrice } from '@/utils/format'
import { FREE_SHIPPING_THRESHOLD } from '@/utils/constants'
import { buttonStyles } from '@/utils/buttonStyles'
import EmptyState from '@/components/common/EmptyState'
import { useFocusTrap } from '@/hooks/useFocusTrap'
import { useLockBodyScroll } from '@/hooks/useLockBodyScroll'
import CartItem from './CartItem'

export default function CartDrawer() {
  const cartOpen = useUiStore((state) => state.cartOpen)
  const closeCart = useUiStore((state) => state.closeCart)
  const items = useCartStore((state) => state.items)
  const couponCode = useCartStore((state) => state.couponCode)
  const updateQuantity = useCartStore((state) => state.updateQuantity)
  const removeItem = useCartStore((state) => state.removeItem)
  const reduceMotion = useReducedMotion()
  const containerRef = useFocusTrap(cartOpen, closeCart)
  useLockBodyScroll(cartOpen)

  const lines = useMemo(() => buildCartLines(items), [items])
  const totals = useMemo(
    () => calculateCartTotals({ items: lines, couponCode }),
    [lines, couponCode]
  )

  return createPortal(
    <AnimatePresence>
      {cartOpen && (
        <div className="fixed inset-0 z-[85]">
          <motion.div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={closeCart}
            aria-hidden="true"
          />
          <motion.aside
            ref={containerRef}
            role="dialog"
            aria-modal="true"
            aria-label="Shopping bag"
            tabIndex={-1}
            initial={reduceMotion ? false : { x: '100%' }}
            animate={{ x: 0 }}
            exit={reduceMotion ? undefined : { x: '100%' }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="glass-strong absolute inset-y-0 right-0 flex w-full max-w-md flex-col border-l border-line/10 shadow-lift outline-none"
          >
            <div className="flex items-center justify-between border-b border-line/10 px-5 py-4 sm:px-6">
              <div className="flex items-center gap-2.5">
                <ShoppingBag size={18} className="text-accent-strong" aria-hidden="true" />
                <h2 className="font-display text-lg font-semibold tracking-tight text-ink">
                  Your bag <span className="text-muted">({totals.itemCount})</span>
                </h2>
              </div>
              <button
                type="button"
                onClick={closeCart}
                aria-label="Close bag"
                className="grid h-9 w-9 place-items-center rounded-full text-muted transition hover:bg-line/[0.08] hover:text-ink"
              >
                <X size={18} aria-hidden="true" />
              </button>
            </div>

            {lines.length === 0 ? (
              <div className="flex flex-1 items-center justify-center p-6">
                <EmptyState
                  icon={ShoppingBag}
                  title="Your bag is feeling light"
                  description="Explore the collection and add something you will love."
                  className="w-full border-0 bg-transparent shadow-none backdrop-blur-none"
                  action={
                    <Link
                      to="/shop"
                      onClick={closeCart}
                      className={buttonStyles({ variant: 'primary' })}
                    >
                      Shop the collection
                    </Link>
                  }
                />
              </div>
            ) : (
              <>
                <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-6">
                  {totals.freeShippingRemaining > 0 ? (
                    <div className="mb-5 rounded-2xl border border-line/10 bg-white/[0.04] p-3.5">
                      <p className="text-xs text-muted">
                        You&apos;re{' '}
                        <span className="font-semibold text-ink">
                          {formatPrice(totals.freeShippingRemaining)}
                        </span>{' '}
                        away from complimentary shipping.
                      </p>
                      <div
                        className="mt-2 h-1.5 overflow-hidden rounded-full bg-line/10"
                        aria-hidden="true"
                      >
                        <div
                          className="h-full rounded-full bg-accent transition-[width] duration-500"
                          style={{ width: `${totals.freeShippingProgress}%` }}
                        />
                      </div>
                    </div>
                  ) : (
                    <div className="mb-5 rounded-2xl border border-accent/20 bg-accent/[0.08] p-3.5 text-xs font-medium text-accent-strong">
                      Complimentary standard shipping unlocked — orders over{' '}
                      {formatPrice(FREE_SHIPPING_THRESHOLD)}.
                    </div>
                  )}
                  <ul className="space-y-5">
                    <AnimatePresence initial={false}>
                      {lines.map((line) => (
                        <motion.li
                          key={line.key}
                          layout
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, height: 0, marginTop: 0 }}
                          transition={{ duration: 0.2 }}
                        >
                          <CartItem
                            line={line}
                            compact
                            onQuantityChange={updateQuantity}
                            onRemove={(key) => removeItem(key)}
                          />
                        </motion.li>
                      ))}
                    </AnimatePresence>
                  </ul>
                </div>

                <div className="safe-bottom border-t border-line/10 bg-surface/60 px-5 pb-5 pt-4 sm:px-6">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted">Subtotal</span>
                    <span className="font-display text-xl font-semibold tabular-nums text-ink">
                      {formatPrice(totals.subtotal)}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-muted">
                    Shipping, discounts and tax are calculated at checkout.
                  </p>
                  <div className="mt-4 grid gap-2.5">
                    <Link
                      to="/checkout"
                      onClick={closeCart}
                      className={buttonStyles({
                        variant: 'primary',
                        size: 'lg',
                        className: 'w-full',
                      })}
                    >
                      Checkout
                      <ArrowRight size={16} aria-hidden="true" />
                    </Link>
                    <Link
                      to="/cart"
                      onClick={closeCart}
                      className={buttonStyles({ variant: 'outline', className: 'w-full' })}
                    >
                      View full bag
                    </Link>
                  </div>
                </div>
              </>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>,
    document.body
  )
}

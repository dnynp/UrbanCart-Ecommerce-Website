import { FREE_SHIPPING_THRESHOLD, STANDARD_SHIPPING, EXPRESS_SHIPPING, TAX_RATE } from './constants'
import { calculateDiscount, validateCoupon } from './coupons'

export function roundMoney(value) {
  return Math.round((Number(value) + Number.EPSILON) * 100) / 100
}

/**
 * Pure cart pricing function shared by the bag, drawer and checkout.
 * All figures are demo estimates; no tax is remitted and no payment is taken.
 */
export function calculateCartTotals({
  items = [],
  couponCode = '',
  shippingMethod = 'standard',
} = {}) {
  const subtotal = roundMoney(
    items.reduce((sum, item) => sum + Number(item.price || 0) * Number(item.quantity || 0), 0)
  )
  const itemCount = items.reduce((sum, item) => sum + Number(item.quantity || 0), 0)

  const validation = couponCode
    ? validateCoupon(couponCode, subtotal)
    : { valid: false, coupon: null }
  const coupon = validation.valid ? validation.coupon : null
  const discount = roundMoney(calculateDiscount(subtotal, coupon))
  const discountedSubtotal = Math.max(0, roundMoney(subtotal - discount))

  const hasFreeShippingCoupon = coupon?.type === 'shipping'
  const qualifiesForFreeStandard = discountedSubtotal >= FREE_SHIPPING_THRESHOLD

  let shipping = 0
  if (subtotal > 0) {
    if (hasFreeShippingCoupon) {
      shipping = 0
    } else if (shippingMethod === 'express') {
      shipping = EXPRESS_SHIPPING
    } else {
      shipping = qualifiesForFreeStandard ? 0 : STANDARD_SHIPPING
    }
  }

  const tax = roundMoney(discountedSubtotal * TAX_RATE)
  const total = roundMoney(discountedSubtotal + shipping + tax)
  const freeShippingRemaining = Math.max(
    0,
    roundMoney(FREE_SHIPPING_THRESHOLD - discountedSubtotal)
  )
  const freeShippingProgress =
    FREE_SHIPPING_THRESHOLD > 0
      ? Math.min(100, Math.round((discountedSubtotal / FREE_SHIPPING_THRESHOLD) * 100))
      : 100

  return {
    subtotal,
    discount,
    shipping,
    tax,
    total,
    itemCount,
    coupon,
    couponCode: coupon?.code || '',
    shippingMethod: shippingMethod === 'express' ? 'express' : 'standard',
    qualifiesForFreeStandard: qualifiesForFreeStandard || hasFreeShippingCoupon,
    freeShippingRemaining,
    freeShippingProgress,
  }
}

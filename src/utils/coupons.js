import { formatPrice } from './format'

/**
 * Coupon data used in demo mode. Discounts apply to the item subtotal before
 * shipping and estimated tax.
 */
export const COUPONS = {
  WELCOME10: {
    code: 'WELCOME10',
    type: 'percent',
    value: 10,
    minSubtotal: 0,
    label: '10% off your first order',
  },
  SAVE20: {
    code: 'SAVE20',
    type: 'fixed',
    value: 300,
    minSubtotal: 1999,
    label: '₹300 off orders of ₹999 or more',
  },
  FREESHIP: {
    code: 'FREESHIP',
    type: 'shipping',
    value: 0,
    minSubtotal: 999,
    label: 'Free shipping on orders of ₹499 or more',
  },
}

export const COUPON_LIST = Object.values(COUPONS)

/**
 * Checks whether a coupon can be used for the current subtotal.
 * @returns {{ valid: boolean, coupon: object | null, message: string }}
 */
export function validateCoupon(rawCode, subtotal) {
  const code = String(rawCode || '')
    .trim()
    .toUpperCase()
  const safeSubtotal = Number.isFinite(Number(subtotal)) ? Number(subtotal) : 0

  if (!code) {
    return { valid: false, coupon: null, message: 'Enter a coupon code.' }
  }

  const coupon = COUPONS[code]
  if (!coupon) {
    return { valid: false, coupon: null, message: `“${code}” is not a valid coupon code.` }
  }

  if (safeSubtotal < coupon.minSubtotal) {
    return {
      valid: false,
      coupon: null,
      message: `Add ${formatPrice(coupon.minSubtotal - safeSubtotal)} more to use ${coupon.code}.`,
    }
  }

  return { valid: true, coupon, message: `${coupon.code} applied — ${coupon.label}.` }
}

export function calculateDiscount(subtotal, coupon) {
  const safeSubtotal = Number.isFinite(Number(subtotal)) ? Number(subtotal) : 0
  if (!coupon) return 0

  if (coupon.type === 'percent') {
    return Math.min(safeSubtotal, safeSubtotal * (coupon.value / 100))
  }
  if (coupon.type === 'fixed') {
    return Math.min(safeSubtotal, coupon.value)
  }
  return 0
}

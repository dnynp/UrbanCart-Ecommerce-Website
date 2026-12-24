import { describe, expect, it } from 'vitest'
import { calculateCartTotals, roundMoney } from './pricing'
import { calculateDiscount, validateCoupon } from './coupons'

const line = (price, quantity) => ({ price, quantity })

describe('roundMoney', () => {
  it('rounds to two decimal places', () => {
    expect(roundMoney(10.005)).toBe(10.01)
    expect(roundMoney(0.1 + 0.2)).toBe(0.3)
  })
})

describe('coupons', () => {
  it('validates codes case-insensitively and trims whitespace', () => {
    const result = validateCoupon('  welcome10 ', 80)
    expect(result.valid).toBe(true)
    expect(result.coupon.code).toBe('WELCOME10')
  })

  it('rejects empty and unknown codes', () => {
    expect(validateCoupon('', 100)).toMatchObject({ valid: false, coupon: null })
    expect(validateCoupon('NOPE', 100).message).toContain('not a valid coupon')
  })

  it('enforces minimum subtotals', () => {
    const result = validateCoupon('SAVE20', 100)
    expect(result.valid).toBe(false)
    expect(result.message).toContain('1,899')
    expect(validateCoupon('SAVE20', 1999).valid).toBe(true)
    expect(validateCoupon('FREESHIP', 998.99).valid).toBe(false)
    expect(validateCoupon('FREESHIP', 999).valid).toBe(true)
  })

  it('calculates percent, fixed and shipping discounts', () => {
    expect(calculateDiscount(200, { type: 'percent', value: 10 })).toBe(20)
    expect(calculateDiscount(100, { type: 'fixed', value: 20 })).toBe(20)
    expect(calculateDiscount(10, { type: 'fixed', value: 20 })).toBe(10)
    expect(calculateDiscount(100, { type: 'shipping', value: 0 })).toBe(0)
    expect(calculateDiscount(100, null)).toBe(0)
  })
})

describe('calculateCartTotals', () => {
  it('returns zeroed totals for an empty bag', () => {
    expect(calculateCartTotals()).toMatchObject({
      subtotal: 0,
      discount: 0,
      shipping: 0,
      tax: 0,
      total: 0,
      itemCount: 0,
      couponCode: '',
    })
  })

  it('charges standard shipping and 18% GST below the free-shipping threshold', () => {
    const totals = calculateCartTotals({ items: [line(50, 2)] })
    expect(totals.subtotal).toBe(100)
    expect(totals.shipping).toBe(49)
    expect(totals.tax).toBe(18)
    expect(totals.total).toBe(167)
    expect(totals.freeShippingRemaining).toBe(899)
    expect(totals.freeShippingProgress).toBe(10)
  })

  it('gives free standard shipping at ₹999 and charges ₹129 for express', () => {
    const standard = calculateCartTotals({ items: [line(999, 1)] })
    expect(standard.shipping).toBe(0)
    expect(standard.qualifiesForFreeStandard).toBe(true)

    const express = calculateCartTotals({ items: [line(999, 1)], shippingMethod: 'express' })
    expect(express.shipping).toBe(129)
    expect(express.shippingMethod).toBe('express')
    expect(express.total).toBe(1307.82)
  })

  it('applies WELCOME10 before shipping and GST', () => {
    const totals = calculateCartTotals({ items: [line(100, 1)], couponCode: 'welcome10' })
    expect(totals.subtotal).toBe(100)
    expect(totals.discount).toBe(10)
    expect(totals.tax).toBeCloseTo(16.2)
    expect(totals.shipping).toBe(49)
    expect(totals.total).toBeCloseTo(155.2)
    expect(totals.couponCode).toBe('WELCOME10')
  })

  it('evaluates free shipping on the discounted subtotal', () => {
    const eligible = calculateCartTotals({ items: [line(23000, 1)], couponCode: 'SAVE20' })
    expect(eligible.discount).toBe(300)
    expect(eligible.shipping).toBe(0)

    const below = calculateCartTotals({ items: [line(1100, 1)], couponCode: 'WELCOME10' })
    expect(below.discount).toBe(110)
    expect(below.shipping).toBe(49)
  })

  it('waives shipping with FREESHIP when eligible', () => {
    const totals = calculateCartTotals({ items: [line(3000, 2)], couponCode: 'FREESHIP' })
    expect(totals.shipping).toBe(0)
    expect(totals.discount).toBe(0)
    expect(totals.qualifiesForFreeStandard).toBe(true)
  })

  it('ignores a coupon that no longer meets its minimum', () => {
    const totals = calculateCartTotals({ items: [line(30, 1)], couponCode: 'SAVE20' })
    expect(totals.coupon).toBeNull()
    expect(totals.discount).toBe(0)
    expect(totals.couponCode).toBe('')
  })

  it('never produces a negative total', () => {
    const totals = calculateCartTotals({ items: [line(0, 1)], couponCode: 'SAVE20' })
    expect(totals.total).toBeGreaterThanOrEqual(0)
  })
})

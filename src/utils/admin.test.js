import { describe, expect, it } from 'vitest'
import {
  DEMO_ADMIN_EMAIL,
  ORDER_TRANSITIONS,
  allowedOrderTransitions,
  formatPlainNumber,
  fromDateTimeLocal,
  orderStatusLabel,
  statusLabel,
  statusTone,
  toDateTimeLocal,
} from './admin'
import {
  buildCouponPayload,
  buildProductPayload,
  parseSpecs,
  toProductFormState,
  validateCouponForm,
  validateProductForm,
} from './adminForm'
import { shouldBypassSmoothScroll } from './smoothScroll'

const CATEGORIES = [
  { id: 1, name: 'Audio' },
  { id: 2, name: 'Home & Living' },
]
const BRANDS = [
  { id: 7, name: 'Aural' },
  { id: 8, name: 'Halcyon' },
]

const DETAIL = {
  id: 'demo-product-1',
  name: 'Halcyon Pro Headphones',
  slug: 'halcyon-pro-headphones',
  tagline: 'Quiet focus, anywhere.',
  description: 'Over-ear headphones.',
  category: 'Audio',
  brand: 'Aural',
  price: 4990,
  compareAtPrice: 6990,
  badge: 'bestseller',
  featured: true,
  newArrival: false,
  active: true,
  images: ['/products/one.jpg', '/products/two.jpg'],
  features: ['40-hour battery', 'Hybrid ANC'],
  specs: { Battery: '40 hours', Weight: '250 g' },
  variants: [
    {
      id: 'variant-1',
      color: 'Obsidian',
      colorHex: '#101418',
      size: 'One size',
      sku: 'HALCYON-001',
      priceOverride: null,
      stock: 12,
      active: true,
    },
    {
      id: 'variant-2',
      color: 'Jade',
      colorHex: '#1f6f5c',
      size: 'One size',
      sku: 'HALCYON-002',
      priceOverride: 5490,
      stock: 0,
      active: false,
    },
  ],
}

function validProductForm() {
  return toProductFormState(DETAIL, CATEGORIES, BRANDS)
}

function validCouponForm(overrides = {}) {
  return {
    code: 'festive15',
    label: '15% off festive picks',
    type: 'PERCENT',
    value: '15',
    minSubtotal: '999',
    usageLimit: '100',
    startsAt: '',
    expiresAt: '',
    active: true,
    ...overrides,
  }
}

describe('admin vocabulary', () => {
  it('documents the demo admin email', () => {
    expect(DEMO_ADMIN_EMAIL).toBe('admin@urbancart.test')
  })

  it('filters payment-controlled targets out of order transitions', () => {
    expect(allowedOrderTransitions('PAID')).toEqual(['PROCESSING', 'CANCELLED'])
    expect(allowedOrderTransitions('PENDING_PAYMENT')).toEqual(['CANCELLED'])
    expect(allowedOrderTransitions('PAYMENT_FAILED')).toEqual(['CANCELLED'])
    expect(allowedOrderTransitions('PROCESSING')).toEqual(['SHIPPED', 'CANCELLED'])
    expect(allowedOrderTransitions('SHIPPED')).toEqual(['DELIVERED'])
    expect(allowedOrderTransitions('DELIVERED')).toEqual(['RETURN_REQUESTED'])
    expect(allowedOrderTransitions('RETURN_REQUESTED')).toEqual(['RETURNED', 'DELIVERED'])
    expect(allowedOrderTransitions('RETURNED')).toEqual(['REFUNDED'])
    expect(allowedOrderTransitions('CANCELLED')).toEqual([])
    expect(allowedOrderTransitions('REFUNDED')).toEqual([])
    expect(allowedOrderTransitions('SOMETHING_ELSE')).toEqual([])
  })

  it('keeps every transition target a known status', () => {
    const known = new Set(Object.keys(ORDER_TRANSITIONS))
    Object.values(ORDER_TRANSITIONS).forEach((targets) => {
      targets.forEach((target) => expect(known.has(target)).toBe(true))
    })
  })

  it('formats order, payment and account status labels', () => {
    expect(orderStatusLabel('PENDING_PAYMENT')).toBe('Pending payment')
    expect(orderStatusLabel('RETURN_REQUESTED')).toBe('Return requested')
    expect(orderStatusLabel('SOMETHING_WEIRD')).toBe('something weird')
    expect(orderStatusLabel('')).toBe('Unknown')
    expect(statusLabel('ACTIVE')).toBe('Active')
    expect(statusLabel('ADMIN')).toBe('Admin')
    expect(statusLabel(null)).toBe('Unknown')
  })

  it('maps statuses onto semantic tones', () => {
    expect(statusTone('PAID')).toBe('positive')
    expect(statusTone('DELIVERED')).toBe('positive')
    expect(statusTone('PROCESSING')).toBe('info')
    expect(statusTone('PENDING')).toBe('warning')
    expect(statusTone('PAYMENT_FAILED')).toBe('danger')
    expect(statusTone('CANCELLED')).toBe('danger')
    expect(statusTone('WHATEVER')).toBe('neutral')
  })

  it('formats plain numbers using Indian digit grouping', () => {
    expect(formatPlainNumber(0)).toBe('0')
    expect(formatPlainNumber('1234567')).toBe('12,34,567')
    expect(formatPlainNumber(null)).toBe('0')
    expect(formatPlainNumber('not a number')).toBe('0')
  })

  it('converts between ISO timestamps and datetime-local values', () => {
    const local = '2026-01-15T09:30'
    const iso = fromDateTimeLocal(local)
    expect(iso).toBe(new Date(local).toISOString())
    expect(toDateTimeLocal(iso)).toBe(local)
    expect(fromDateTimeLocal('')).toBeNull()
    expect(toDateTimeLocal(null)).toBe('')
    expect(toDateTimeLocal('not a date')).toBe('')
  })
})

describe('smooth scroll bypass', () => {
  it('bypasses Lenis only for the admin route tree', () => {
    expect(shouldBypassSmoothScroll('/admin')).toBe(true)
    expect(shouldBypassSmoothScroll('/admin/orders')).toBe(true)
    expect(shouldBypassSmoothScroll('/admin/products')).toBe(true)
    expect(shouldBypassSmoothScroll('/')).toBe(false)
    expect(shouldBypassSmoothScroll('/product/halcyon-pro-headphones')).toBe(false)
    expect(shouldBypassSmoothScroll('/administrator')).toBe(false)
    expect(shouldBypassSmoothScroll(undefined)).toBe(false)
  })
})

describe('admin product form helpers', () => {
  it('resolves category and brand ids by name when the API omits them', () => {
    const form = toProductFormState(DETAIL, CATEGORIES, BRANDS)
    expect(form.categoryId).toBe('1')
    expect(form.brandId).toBe('7')
    expect(form.price).toBe('4990')
    expect(form.compareAtPrice).toBe('6990')
    expect(form.imagesText).toBe('/products/one.jpg\n/products/two.jpg')
    expect(form.featuresText).toBe('40-hour battery\nHybrid ANC')
    expect(form.specsText).toBe('Battery: 40 hours\nWeight: 250 g')
    expect(form.variants).toHaveLength(2)
    expect(form.variants[0]).toMatchObject({ id: 'variant-1', priceOverride: '', stock: '12', active: true })
    expect(form.variants[1]).toMatchObject({ id: 'variant-2', priceOverride: '5490', stock: '0', active: false })
  })

  it('falls back to a single blank variant when a product has none', () => {
    const form = toProductFormState({ ...DETAIL, variants: [] }, CATEGORIES, BRANDS)
    expect(form.variants).toEqual([
      { id: undefined, color: '', colorHex: '', size: '', sku: '', priceOverride: '', stock: '0', active: true },
    ])
  })

  it('parses key: value specification lines and ignores malformed lines', () => {
    expect(parseSpecs('Battery: 40 hours\nno separator\n: missing key\nWeight: 250 g')).toEqual({
      Battery: '40 hours',
      Weight: '250 g',
    })
  })

  it('accepts a complete product form', () => {
    expect(validateProductForm(validProductForm())).toBeNull()
  })

  it('rejects missing, invalid and inconsistent product fields', () => {
    expect(validateProductForm({ ...validProductForm(), name: '   ' })).toBe('Product name is required.')
    expect(validateProductForm({ ...validProductForm(), description: '' })).toBe('Description is required.')
    expect(validateProductForm({ ...validProductForm(), categoryId: '' })).toBe('Choose a category.')
    expect(validateProductForm({ ...validProductForm(), brandId: '' })).toBe('Choose a brand.')
    expect(validateProductForm({ ...validProductForm(), price: '-1' })).toBe('Enter a selling price of zero or more.')
    expect(validateProductForm({ ...validProductForm(), price: '' })).toBe('Enter a selling price of zero or more.')
    expect(validateProductForm({ ...validProductForm(), compareAtPrice: '1000' })).toBe(
      'Compare-at price must be at least the selling price.'
    )
    expect(validateProductForm({ ...validProductForm(), variants: [] })).toBe(
      'Add at least one variant so the product can be sold.'
    )
    const duplicate = validProductForm()
    duplicate.variants.push({ ...duplicate.variants[0], id: undefined })
    expect(validateProductForm(duplicate)).toBe('Variant 3 repeats the same colour and size combination.')
    const badStock = validProductForm()
    badStock.variants[0].stock = '1.5'
    expect(validateProductForm(badStock)).toBe(
      'Variant 1 needs a stock quantity that is a whole number of zero or more.'
    )
    const negativeStock = validProductForm()
    negativeStock.variants[0].stock = '-2'
    expect(validateProductForm(negativeStock)).toBe(
      'Variant 1 needs a stock quantity that is a whole number of zero or more.'
    )
    const badOverride = validProductForm()
    badOverride.variants[0].priceOverride = '-5'
    expect(validateProductForm(badOverride)).toBe('Variant 1 price override must be zero or more.')
  })

  it('builds a clean product payload for the API', () => {
    const form = {
      ...validProductForm(),
      name: '  Halcyon Pro Headphones  ',
      slug: '  halcyon-pro  ',
      tagline: '  Quiet focus  ',
      description: '  Great headphones.  ',
      compareAtPrice: '',
      badge: '',
      imagesText: ' /a.jpg \n\n /b.jpg ',
      featuresText: '40-hour battery\n\nHybrid ANC',
      specsText: 'Battery: 40 hours\nBad line\nWeight: 250 g',
      variants: [
        { id: 'variant-1', color: ' Obsidian ', colorHex: ' #101418 ', size: ' One size ', sku: ' SKU-1 ', priceOverride: '', stock: '8', active: true },
        { id: undefined, color: 'Jade', colorHex: '', size: '', sku: '', priceOverride: '5200', stock: '0', active: false },
      ],
    }
    const payload = buildProductPayload(form)
    expect(payload).toMatchObject({
      name: 'Halcyon Pro Headphones',
      slug: 'halcyon-pro',
      tagline: 'Quiet focus',
      description: 'Great headphones.',
      categoryId: 1,
      brandId: 7,
      price: 4990,
      compareAtPrice: null,
      badge: null,
      featured: true,
      newArrival: false,
      active: true,
      images: ['/a.jpg', '/b.jpg'],
      features: ['40-hour battery', 'Hybrid ANC'],
      specs: { Battery: '40 hours', Weight: '250 g' },
    })
    expect(payload.variants[0]).toEqual({
      id: 'variant-1',
      color: 'Obsidian',
      colorHex: '#101418',
      size: 'One size',
      sku: 'SKU-1',
      priceOverride: null,
      stock: 8,
      active: true,
    })
    expect(payload.variants[1]).toEqual({
      id: undefined,
      color: 'Jade',
      colorHex: '',
      size: '',
      sku: '',
      priceOverride: 5200,
      stock: 0,
      active: false,
    })
  })
})

describe('admin coupon form helpers', () => {
  it('accepts a complete percentage coupon', () => {
    expect(validateCouponForm(validCouponForm())).toBeNull()
  })

  it('rejects invalid coupon codes, labels, values, limits and dates', () => {
    expect(validateCouponForm(validCouponForm({ code: ' ' }))).toBe('Coupon code is required.')
    expect(validateCouponForm(validCouponForm({ code: 'bad code!' }))).toBe(
      'Use letters, digits, - or _ only for the coupon code.'
    )
    expect(validateCouponForm(validCouponForm({ code: 'A'.repeat(41) }))).toBe(
      'Coupon code must be 40 characters or fewer.'
    )
    expect(validateCouponForm(validCouponForm({ label: '' }))).toBe('Coupon label is required.')
    expect(validateCouponForm(validCouponForm({ type: 'BOGUS' }))).toBe('Choose a coupon type.')
    expect(validateCouponForm(validCouponForm({ value: '-1' }))).toBe('Coupon value must be zero or more.')
    expect(validateCouponForm(validCouponForm({ value: '0' }))).toBe(
      'Percentage coupons must be between 0 and 100.'
    )
    expect(validateCouponForm(validCouponForm({ value: '150' }))).toBe(
      'Percentage coupons must be between 0 and 100.'
    )
    expect(validateCouponForm(validCouponForm({ type: 'SHIPPING', value: '50' }))).toBe(
      'Shipping coupons must have a value of 0.'
    )
    expect(validateCouponForm(validCouponForm({ minSubtotal: '-10' }))).toBe(
      'Minimum subtotal must be zero or more.'
    )
    expect(validateCouponForm(validCouponForm({ usageLimit: '0' }))).toBe(
      'Usage limit must be a whole number of 1 or more.'
    )
    expect(validateCouponForm(validCouponForm({ usageLimit: '2.5' }))).toBe(
      'Usage limit must be a whole number of 1 or more.'
    )
    expect(
      validateCouponForm(validCouponForm({ startsAt: '2026-02-01T10:00', expiresAt: '2026-01-01T10:00' }))
    ).toBe('Expiry must be after the start date.')
  })

  it('builds a clean coupon payload', () => {
    expect(
      buildCouponPayload(
        validCouponForm({
          startsAt: '2026-01-01T00:00',
          expiresAt: '2026-02-01T00:00',
        })
      )
    ).toEqual({
      code: 'FESTIVE15',
      label: '15% off festive picks',
      type: 'PERCENT',
      value: 15,
      minSubtotal: 999,
      usageLimit: 100,
      startsAt: new Date('2026-01-01T00:00').toISOString(),
      expiresAt: new Date('2026-02-01T00:00').toISOString(),
      active: true,
    })

    expect(
      buildCouponPayload(
        validCouponForm({
          code: 'freeship',
          type: 'SHIPPING',
          value: '45',
          minSubtotal: '',
          usageLimit: '',
          active: false,
        })
      )
    ).toEqual({
      code: 'FREESHIP',
      label: '15% off festive picks',
      type: 'SHIPPING',
      value: 0,
      minSubtotal: 0,
      usageLimit: null,
      startsAt: null,
      expiresAt: null,
      active: false,
    })
  })
})

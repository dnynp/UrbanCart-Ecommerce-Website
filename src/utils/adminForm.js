/**
 * Pure form-model helpers shared by the admin product and coupon screens.
 * Kept free of React so they can be unit-tested directly.
 */
import { COUPON_TYPES, fromDateTimeLocal } from './admin'

/* ----------------------------------------------------------------- products */

function linesOf(text) {
  return String(text || '')
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
}

export function parseSpecs(text) {
  const specs = {}
  linesOf(text).forEach((line) => {
    const separator = line.indexOf(':')
    if (separator <= 0) return
    const key = line.slice(0, separator).trim()
    const value = line.slice(separator + 1).trim()
    if (key) specs[key] = value
  })
  return specs
}

/** Shape a product detail DTO into the controlled form model. */
export function toProductFormState(detail, categories = [], brands = []) {
  const categoryMatch =
    categories.find((category) => category.id === Number(detail.categoryId)) ||
    categories.find((category) => category.name === detail.category)
  const brandMatch =
    brands.find((brand) => brand.id === Number(detail.brandId)) ||
    brands.find((brand) => brand.name === detail.brand)
  const variants = (detail.variants || []).map((variant) => ({
    id: variant.id,
    color: variant.color || '',
    colorHex: variant.colorHex || '',
    size: variant.size || '',
    sku: variant.sku || '',
    priceOverride: variant.priceOverride == null ? '' : String(variant.priceOverride),
    stock: String(variant.stock ?? 0),
    active: variant.active !== false,
  }))
  return {
    name: detail.name || '',
    slug: detail.slug || '',
    tagline: detail.tagline || '',
    description: detail.description || '',
    categoryId: categoryMatch ? String(categoryMatch.id) : '',
    brandId: brandMatch ? String(brandMatch.id) : '',
    price: detail.price == null ? '' : String(detail.price),
    compareAtPrice: detail.compareAtPrice == null ? '' : String(detail.compareAtPrice),
    badge: detail.badge || '',
    featured: Boolean(detail.featured),
    newArrival: Boolean(detail.newArrival),
    active: detail.active !== false,
    imagesText: (detail.images || []).join('\n'),
    featuresText: (detail.features || []).join('\n'),
    specsText: Object.entries(detail.specs || {})
      .map(([key, value]) => `${key}: ${value}`)
      .join('\n'),
    variants: variants.length
      ? variants
      : [{ id: undefined, color: '', colorHex: '', size: '', sku: '', priceOverride: '', stock: '0', active: true }],
  }
}

/** Client-side validation mirroring the backend ProductRequest constraints. */
export function validateProductForm(form) {
  if (!form.name.trim()) return 'Product name is required.'
  if (form.name.trim().length > 180) return 'Product name must be 180 characters or fewer.'
  if (!form.description.trim()) return 'Description is required.'
  if (!form.categoryId) return 'Choose a category.'
  if (!form.brandId) return 'Choose a brand.'
  if (form.price === '' || !Number.isFinite(Number(form.price)) || Number(form.price) < 0) {
    return 'Enter a selling price of zero or more.'
  }
  const price = Number(form.price)
  if (form.compareAtPrice !== '') {
    const compareAt = Number(form.compareAtPrice)
    if (!Number.isFinite(compareAt) || compareAt < 0) return 'Compare-at price must be zero or more.'
    if (compareAt < price) return 'Compare-at price must be at least the selling price.'
  }
  if (form.variants.length === 0) return 'Add at least one variant so the product can be sold.'
  const combos = new Set()
  for (let index = 0; index < form.variants.length; index += 1) {
    const variant = form.variants[index]
    const key = `${variant.color.trim()}|${variant.size.trim()}`.toLowerCase()
    if (combos.has(key)) {
      return `Variant ${index + 1} repeats the same colour and size combination.`
    }
    combos.add(key)
    const stock = Number(variant.stock)
    if (variant.stock === '' || !Number.isInteger(stock) || stock < 0) {
      return `Variant ${index + 1} needs a stock quantity that is a whole number of zero or more.`
    }
    if (variant.priceOverride !== '') {
      const override = Number(variant.priceOverride)
      if (!Number.isFinite(override) || override < 0) {
        return `Variant ${index + 1} price override must be zero or more.`
      }
    }
  }
  return null
}

export function buildProductPayload(form) {
  return {
    name: form.name.trim(),
    slug: form.slug.trim(),
    tagline: form.tagline.trim(),
    description: form.description.trim(),
    categoryId: Number(form.categoryId),
    brandId: Number(form.brandId),
    price: Number(form.price),
    compareAtPrice: form.compareAtPrice === '' ? null : Number(form.compareAtPrice),
    badge: form.badge || null,
    featured: Boolean(form.featured),
    newArrival: Boolean(form.newArrival),
    active: Boolean(form.active),
    images: linesOf(form.imagesText),
    features: linesOf(form.featuresText),
    specs: parseSpecs(form.specsText),
    variants: form.variants.map((variant) => ({
      id: variant.id || undefined,
      color: variant.color.trim(),
      colorHex: variant.colorHex.trim(),
      size: variant.size.trim(),
      sku: variant.sku.trim(),
      priceOverride: variant.priceOverride === '' ? null : Number(variant.priceOverride),
      stock: Number(variant.stock),
      active: variant.active !== false,
    })),
  }
}

/* ------------------------------------------------------------------ coupons */

export function validateCouponForm(form) {
  const code = form.code.trim()
  if (!code) return 'Coupon code is required.'
  if (!/^[A-Za-z0-9_-]+$/.test(code)) return 'Use letters, digits, - or _ only for the coupon code.'
  if (code.length > 40) return 'Coupon code must be 40 characters or fewer.'
  if (!form.label.trim()) return 'Coupon label is required.'
  if (form.label.trim().length > 160) return 'Coupon label must be 160 characters or fewer.'
  if (!COUPON_TYPES.some((type) => type.value === form.type)) return 'Choose a coupon type.'
  const value = Number(form.value)
  if (form.value === '' || !Number.isFinite(value) || value < 0) return 'Coupon value must be zero or more.'
  if (form.type === 'PERCENT' && (value <= 0 || value > 100)) {
    return 'Percentage coupons must be between 0 and 100.'
  }
  if (form.type === 'SHIPPING' && value !== 0) return 'Shipping coupons must have a value of 0.'
  if (form.minSubtotal !== '' && (!Number.isFinite(Number(form.minSubtotal)) || Number(form.minSubtotal) < 0)) {
    return 'Minimum subtotal must be zero or more.'
  }
  if (form.usageLimit !== '') {
    const limit = Number(form.usageLimit)
    if (!Number.isInteger(limit) || limit < 1) return 'Usage limit must be a whole number of 1 or more.'
  }
  const startsAt = fromDateTimeLocal(form.startsAt)
  const expiresAt = fromDateTimeLocal(form.expiresAt)
  if (startsAt && expiresAt && new Date(expiresAt) <= new Date(startsAt)) {
    return 'Expiry must be after the start date.'
  }
  return null
}

export function buildCouponPayload(form) {
  return {
    code: form.code.trim().toUpperCase(),
    label: form.label.trim(),
    type: form.type,
    value: form.type === 'SHIPPING' ? 0 : Number(form.value),
    minSubtotal: form.minSubtotal === '' ? 0 : Number(form.minSubtotal),
    usageLimit: form.usageLimit === '' ? null : Number(form.usageLimit),
    startsAt: fromDateTimeLocal(form.startsAt),
    expiresAt: fromDateTimeLocal(form.expiresAt),
    active: Boolean(form.active),
  }
}

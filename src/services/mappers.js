/**
 * Adapters between backend DTOs and the camelCase view models consumed by the
 * existing storefront UI. Amounts arrive as JSON numbers or numeric strings
 * (BigDecimal serialises as a number), so every money field is normalised.
 */
export function num(value, fallback = 0) {
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : fallback
}

export function mapUser(dto) {
  if (!dto) return null
  const fullName = dto.fullName || [dto.firstName, dto.lastName].filter(Boolean).join(' ')
  return {
    id: dto.id,
    name: fullName || dto.email,
    firstName: dto.firstName || fullName.split(' ')[0] || '',
    lastName: dto.lastName || fullName.split(' ').slice(1).join(' '),
    email: dto.email,
    phone: dto.phone || '',
    role: dto.role || 'CUSTOMER',
    status: dto.status || 'ACTIVE',
    emailVerified: Boolean(dto.emailVerified),
    joinedAt: dto.createdAt || new Date().toISOString(),
  }
}

export function mapProductSummary(dto) {
  if (!dto) return null
  return {
    ...dto,
    id: dto.id,
    price: num(dto.price),
    compareAtPrice: dto.compareAtPrice == null ? null : num(dto.compareAtPrice),
    discountPercent: num(dto.discountPercent),
    rating: num(dto.rating),
    reviewCount: num(dto.reviewCount),
    stock: num(dto.stock),
    images: Array.isArray(dto.images) ? dto.images : [],
    colors: Array.isArray(dto.colors) ? dto.colors : [],
    sizes: Array.isArray(dto.sizes) ? dto.sizes : [],
  }
}

export function mapProductDetail(dto) {
  const summary = mapProductSummary(dto)
  if (!summary) return null
  return {
    ...summary,
    description: dto.description || '',
    features: Array.isArray(dto.features) ? dto.features : [],
    specs: dto.specs || {},
    variants: (dto.variants || []).map((variant) => ({
      ...variant,
      price: variant.price == null ? null : num(variant.price),
      compareAtPrice: variant.compareAtPrice == null ? null : num(variant.compareAtPrice),
      stock: num(variant.stock),
    })),
  }
}

export function mapReview(dto) {
  return {
    id: dto.id,
    author: dto.authorName || 'UrbanCart customer',
    rating: num(dto.rating),
    title: dto.title,
    body: dto.body,
    date: dto.createdAt,
    verifiedPurchase: Boolean(dto.verifiedPurchase),
    status: dto.status,
    userId: dto.userId,
    productId: dto.productId,
  }
}

export function mapCartLine(item) {
  const product = mapProductSummary(item.product) || {}
  const quantity = num(item.quantity, 1)
  return {
    key: item.id,
    id: item.id,
    variantId: item.variantId,
    productId: item.productId,
    slug: item.productSlug || product.slug,
    name: item.productName || product.name,
    brand: product.brand || '',
    image: item.image || product.images?.[0] || '',
    price: num(item.unitPrice, num(product.price)),
    compareAtPrice: item.compareAtPrice == null ? product.compareAtPrice ?? null : num(item.compareAtPrice),
    color: item.color || '',
    size: item.size || '',
    quantity,
    lineTotal: num(item.lineTotal, num(item.unitPrice) * quantity),
    maxQuantity: Math.max(1, num(item.maxQuantity, 1)),
    availableStock: num(item.availableStock),
    inStock: Boolean(item.inStock),
    product: item.product ? product : null,
  }
}

export function mapCart(dto) {
  if (!dto) return { items: [], couponCode: '', couponMessage: null, totals: null }
  const items = (dto.items || []).map(mapCartLine)
  return {
    items,
    couponCode: dto.couponCode || '',
    couponMessage: dto.couponMessage || null,
    itemCount: num(dto.itemCount),
    totals: {
      subtotal: num(dto.subtotal),
      discount: num(dto.discount),
      shipping: num(dto.shipping),
      tax: num(dto.tax),
      total: num(dto.total),
      itemCount: num(dto.itemCount),
      shippingMethod: dto.shippingMethod === 'express' ? 'express' : 'standard',
      freeShippingRemaining: num(dto.freeShippingRemaining),
      freeShippingProgress: num(dto.freeShippingProgress),
      couponCode: dto.couponCode || '',
    },
  }
}

export function mapWishlist(dto) {
  const items = (dto?.items || []).map((entry) => ({
    id: entry.id,
    addedAt: entry.addedAt,
    product: mapProductSummary(entry.product),
  }))
  return { items, ids: items.map((entry) => entry.product.id), count: items.length }
}

const PAYMENT_LABELS = {
  upi: 'UPI',
  card: 'Credit / debit card',
  netbanking: 'Net banking',
  'cash-on-delivery': 'Cash on delivery',
  'demo-card': 'Demo card',
  'demo-wallet': 'Demo wallet',
}

export function mapOrder(dto) {
  if (!dto) return null
  const nameParts = (dto.customerName || '').trim().split(/\s+/)
  const express = String(dto.shippingMethod || '').toLowerCase() === 'express'
  const items = (dto.items || []).map((item) => ({
    id: item.id,
    productId: item.productId,
    variantId: item.variantId,
    slug: item.productSlug,
    name: item.productName,
    image: item.image,
    sku: item.sku,
    color: item.color || '',
    size: item.size || '',
    price: num(item.unitPrice),
    quantity: num(item.quantity),
    lineTotal: num(item.lineTotal),
  }))
  return {
    id: dto.id,
    orderNumber: dto.orderNumber,
    status: dto.status,
    paymentStatus: dto.paymentStatus,
    currency: dto.currency,
    createdAt: dto.createdAt || dto.placedAt,
    placedAt: dto.placedAt,
    paidAt: dto.paidAt,
    cancelledAt: dto.cancelledAt,
    customer: {
      email: dto.customerEmail,
      firstName: nameParts[0] || '',
      lastName: nameParts.slice(1).join(' '),
      name: dto.customerName || '',
      phone: dto.customerPhone || '',
    },
    shippingAddress: {
      address1: dto.shippingLine1,
      address2: dto.shippingLine2 || '',
      city: dto.shippingCity,
      region: dto.shippingState,
      postalCode: dto.shippingPostalCode,
      country: dto.shippingCountry,
    },
    shippingMethod: {
      id: express ? 'express' : 'standard',
      name: dto.shippingName || (express ? 'Express delivery' : 'Standard delivery'),
      description: express ? '2-3 business days' : '4-6 business days',
    },
    paymentMethod: {
      id: dto.paymentMethod,
      label: PAYMENT_LABELS[dto.paymentMethod] || dto.paymentMethod || 'Demo payment',
    },
    couponCode: dto.couponCode || '',
    items,
    itemCount: items.reduce((sum, item) => sum + item.quantity, 0),
    payments: dto.payments || [],
    shipment: dto.shipment || null,
    totals: {
      subtotal: num(dto.subtotal),
      discount: num(dto.discount),
      shipping: num(dto.shipping),
      tax: num(dto.tax),
      total: num(dto.total),
      itemCount: items.reduce((sum, item) => sum + item.quantity, 0),
      shippingMethod: express ? 'express' : 'standard',
      couponCode: dto.couponCode || '',
    },
  }
}

export function mapOrderSummary(dto) {
  if (!dto) return null
  const itemCount = num(dto.itemCount)
  return {
    id: dto.id,
    orderNumber: dto.orderNumber,
    status: dto.status,
    paymentStatus: dto.paymentStatus,
    currency: dto.currency,
    createdAt: dto.placedAt || dto.createdAt,
    placedAt: dto.placedAt,
    itemCount,
    items: [],
    summary: true,
    firstItemName: dto.firstItemName,
    firstItemImage: dto.firstItemImage,
    totals: {
      subtotal: 0,
      discount: 0,
      shipping: 0,
      tax: 0,
      total: num(dto.total),
      itemCount,
      couponCode: '',
    },
  }
}

/** Convert the server-side checkout summary into the storefront totals shape. */
export function mapCheckoutSummary(dto) {
  if (!dto) return null
  const subtotal = num(dto.subtotal)
  const shipping = num(dto.shipping)
  return {
    subtotal,
    discount: num(dto.discount),
    shipping,
    tax: num(dto.tax),
    total: num(dto.total),
    itemCount: num(dto.itemCount),
    couponCode: dto.couponCode || '',
    couponMessage: dto.couponMessage || null,
    shippingMethod: dto.shippingMethod === 'express' ? 'express' : 'standard',
    qualifiesForFreeStandard: Boolean(dto.freeShipping) || shipping === 0,
    freeShippingRemaining: num(dto.freeShippingRemaining),
    freeShippingProgress: 0,
  }
}

/** Convert storefront cart lines + checkout form values into a CheckoutRequest. */
export function toCheckoutRequest(values, lines, couponCode, addressId) {
  const request = {
    email: values.email.trim(),
    firstName: values.firstName.trim(),
    lastName: values.lastName.trim(),
    phone: values.phone.trim(),
    shippingMethod: values.shippingMethod === 'express' ? 'express' : 'standard',
    couponCode: couponCode || undefined,
    paymentMethod: values.paymentMethod || 'upi',
    items: lines.map((line) => ({ variantId: line.variantId, quantity: line.quantity })),
  }
  if (addressId) {
    request.addressId = addressId
  } else {
    request.shippingAddress = {
      line1: values.address1.trim(),
      line2: values.address2?.trim() || undefined,
      city: values.city.trim(),
      state: values.region.trim(),
      postalCode: values.postalCode.trim(),
      country: values.country.trim(),
    }
  }
  return request
}

export function mapAddress(dto) {
  return {
    id: dto.id,
    label: dto.label || 'Address',
    fullName: dto.fullName,
    phone: dto.phone,
    line1: dto.line1,
    line2: dto.line2 || '',
    city: dto.city,
    state: dto.state,
    postalCode: dto.postalCode,
    country: dto.country,
    isDefault: Boolean(dto.isDefault),
    createdAt: dto.createdAt,
  }
}

/**
 * Demo-mode admin backend.
 *
 * The storefront ships without a server in demo mode, so the admin panel uses
 * a small localStorage-backed dataset seeded from the same bundled catalogue
 * the shop displays. Every function mirrors the corresponding Spring Boot
 * admin endpoint closely enough that the UI and tests use one contract in
 * both modes. Nothing here is used when an API URL is configured.
 */
import {
  brands as demoBrandNames,
  categories as demoCategories,
  products as demoProducts,
} from '@/data/products'
import { wait } from './api'

const STORAGE_KEY = 'urbancart-admin-demo-v3'
const LOW_STOCK_THRESHOLD = 10
const ORDER_STATUSES = [
  'PENDING_PAYMENT',
  'PAID',
  'PROCESSING',
  'SHIPPED',
  'DELIVERED',
  'CANCELLED',
  'PAYMENT_FAILED',
  'RETURN_REQUESTED',
  'RETURNED',
  'REFUNDED',
]
const REVENUE_STATUSES = new Set(['PAID', 'PROCESSING', 'SHIPPED', 'DELIVERED'])
const SPEND_STATUSES = new Set([
  'PAID',
  'PROCESSING',
  'SHIPPED',
  'DELIVERED',
  'RETURN_REQUESTED',
])
const CUSTOMER_SPEND_STATUSES = SPEND_STATUSES
const ORDER_TRANSITIONS = {
  PENDING_PAYMENT: ['PAID', 'CANCELLED', 'PAYMENT_FAILED'],
  PAYMENT_FAILED: ['PAID', 'CANCELLED'],
  PAID: ['PROCESSING', 'CANCELLED'],
  PROCESSING: ['SHIPPED', 'CANCELLED'],
  SHIPPED: ['DELIVERED'],
  DELIVERED: ['RETURN_REQUESTED'],
  RETURN_REQUESTED: ['RETURNED', 'DELIVERED'],
  RETURNED: ['REFUNDED'],
  CANCELLED: [],
  REFUNDED: [],
}
const PAYMENT_CONTROLLED_STATUSES = new Set(['PAID', 'PAYMENT_FAILED', 'PENDING_PAYMENT'])

const round2 = (value) => Math.round((Number(value) + Number.EPSILON) * 100) / 100
const nowIso = () => new Date().toISOString()
const clone = (value) => JSON.parse(JSON.stringify(value))

function slugify(value = '') {
  return String(value)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

function daysAgo(days, hour = 10) {
  const date = new Date()
  date.setDate(date.getDate() - Math.floor(days))
  date.setHours(hour, Math.floor((days % 1) * 60), 0, 0)
  return date.toISOString()
}

function genId(prefix) {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`
}

function fail(message) {
  throw new Error(message)
}

function paginate(items, page = 0, size = 20) {
  const safePage = Math.max(0, Number(page) || 0)
  const safeSize = Math.max(1, Math.min(100, Number(size) || 20))
  const totalElements = items.length
  const totalPages = Math.max(1, Math.ceil(totalElements / safeSize))
  const from = safePage * safeSize
  return {
    data: items.slice(from, from + safeSize),
    meta: {
      page: safePage,
      size: safeSize,
      totalElements,
      totalPages,
      hasNext: safePage + 1 < totalPages,
    },
  }
}

function normalizeText(value) {
  return String(value ?? '').trim()
}

/* ------------------------------------------------------------------ seed */

function seedCategories() {
  return demoCategories.map((category, index) => ({
    id: index + 1,
    name: category.name,
    slug: category.slug || category.name,
    description: category.description || '',
    imageUrl: category.image || '',
  }))
}

function seedBrands() {
  return demoBrandNames.map((name, index) => ({
    id: index + 1,
    name,
    slug: slugify(name),
    logoUrl: '',
  }))
}

function splitStock(total, count) {
  const safeTotal = Math.max(0, Number(total) || 0)
  const base = Math.floor(safeTotal / count)
  let remainder = safeTotal - base * count
  return Array.from({ length: count }, () => {
    const value = base + (remainder > 0 ? 1 : 0)
    if (remainder > 0) remainder -= 1
    return value
  })
}

function seedProducts(categories, brands) {
  const categoryByName = new Map(categories.map((category) => [category.name, category]))
  const brandByName = new Map(brands.map((brand) => [brand.name, brand]))

  return demoProducts.map((product, index) => {
    const category = categoryByName.get(product.category) || categories[0]
    const brand = brandByName.get(product.brand) || brands[0]
    const colors = product.colors?.length ? product.colors : [{ name: '', hex: '' }]
    const sizes = product.sizes?.length ? product.sizes : [{ name: '', hex: '' }]
    const combos = []
    for (const color of colors) {
      for (const size of sizes) {
        combos.push({ color: color.name || '', colorHex: color.hex || '', size: size.name || '' })
      }
    }
    const stocks = splitStock(product.stock, combos.length)
    const skuBase = (product.slug || `product-${product.id}`).toUpperCase()
    const variants = combos.map((combo, index) => ({
      id: `demo-variant-${product.id}-${index + 1}`,
      sku: `${skuBase}-${String(index + 1).padStart(3, '0')}`,
      color: combo.color,
      colorHex: combo.colorHex,
      size: combo.size,
      priceOverride: null,
      stock: stocks[index],
      active: true,
    }))
    return {
      id: `demo-product-${product.id}`,
      slug: product.slug,
      name: product.name,
      tagline: product.tagline || '',
      description: product.description || '',
      categoryId: category.id,
      brandId: brand.id,
      price: Number(product.price),
      compareAtPrice: product.compareAtPrice == null ? null : Number(product.compareAtPrice),
      badge: product.badge || null,
      rating: Number(product.rating) || 0,
      reviewCount: Number(product.reviewCount) || 0,
      featured: product.badge === 'bestseller' || index < 2,
      newArrival: index < 8,
      active: true,
      images: product.images || [],
      features: product.features || [],
      specs: product.specs || {},
      variants,
      createdAt: new Date(product.createdAt || Date.now()).toISOString(),
      updatedAt: new Date(product.createdAt || Date.now()).toISOString(),
    }
  })
}

function seedCoupons() {
  return [
    {
      id: 'demo-coupon-welcome10',
      code: 'WELCOME10',
      type: 'PERCENT',
      value: 10,
      minSubtotal: 0,
      label: '10% off your first order',
      active: true,
      startsAt: null,
      expiresAt: null,
      usageLimit: null,
      usedCount: 0,
      createdAt: daysAgo(60),
    },
    {
      id: 'demo-coupon-save20',
      code: 'SAVE20',
      type: 'FIXED',
      value: 300,
      minSubtotal: 1999,
      label: '300 off orders of 1,999 or more',
      active: true,
      startsAt: null,
      expiresAt: null,
      usageLimit: null,
      usedCount: 0,
      createdAt: daysAgo(60),
    },
    {
      id: 'demo-coupon-freeship',
      code: 'FREESHIP',
      type: 'SHIPPING',
      value: 0,
      minSubtotal: 999,
      label: 'Free shipping on orders of 999 or more',
      active: true,
      startsAt: null,
      expiresAt: null,
      usageLimit: null,
      usedCount: 0,
      createdAt: daysAgo(60),
    },
  ]
}

const DEMO_CUSTOMER_SEED = [
  ['Aarav', 'Kulkarni', 'aarav.kulkarni@example.in', '+91 98220 41101', 'Shivaji Nagar', 'Pune', 'Maharashtra', '411005', 'ACTIVE', 40],
  ['Isha', 'Deshmukh', 'isha.deshmukh@example.in', '+91 98220 41102', 'Kothrud', 'Pune', 'Maharashtra', '411038', 'ACTIVE', 36],
  ['Rohan', 'Patil', 'rohan.patil@example.in', '+91 98220 41103', 'Baner', 'Pune', 'Maharashtra', '411045', 'ACTIVE', 31],
  ['Ananya', 'Sharma', 'ananya.sharma@example.in', '+91 99202 41104', 'Bandra West', 'Mumbai', 'Maharashtra', '400050', 'ACTIVE', 28],
  ['Vivaan', 'Mehta', 'vivaan.mehta@example.in', '+91 98220 41105', 'Indiranagar', 'Bengaluru', 'Karnataka', '560038', 'ACTIVE', 24],
  ['Diya', 'Nair', 'diya.nair@example.in', '+91 98450 41106', 'Kakkanad', 'Kochi', 'Kerala', '682030', 'ACTIVE', 21],
  ['Kabir', 'Singh', 'kabir.singh@example.in', '+91 98110 41107', 'Rajouri Garden', 'New Delhi', 'Delhi', '110027', 'ACTIVE', 18],
  ['Meera', 'Iyer', 'meera.iyer@example.in', '+91 98400 41108', 'Adyar', 'Chennai', 'Tamil Nadu', '600020', 'ACTIVE', 15],
  ['Arjun', 'Joshi', 'arjun.joshi@example.in', '+91 98230 41109', 'Deccan Gymkhana', 'Pune', 'Maharashtra', '411004', 'DISABLED', 12],
  ['Saanvi', 'Reddy', 'saanvi.reddy@example.in', '+91 98490 41110', 'Jubilee Hills', 'Hyderabad', 'Telangana', '500033', 'LOCKED', 9],
  ['Aditya', 'Verma', 'aditya.verma@example.in', '+91 98220 41111', 'Viman Nagar', 'Pune', 'Maharashtra', '411014', 'ACTIVE', 6],
]

function seedCustomers() {
  const customers = DEMO_CUSTOMER_SEED.map((entry, index) => {
    const [firstName, lastName, email, phone, line1, city, state, postalCode, status, joinedDaysAgo] = entry
    return {
      id: `demo-customer-${index + 1}`,
      email,
      firstName,
      lastName,
      fullName: `${firstName} ${lastName}`,
      phone,
      role: 'CUSTOMER',
      status,
      emailVerified: index % 3 !== 0,
      failedLoginCount: status === 'LOCKED' ? 5 : 0,
      lockedUntil: null,
      lastLoginAt: status === 'ACTIVE' ? daysAgo(index + 0.2, 18) : null,
      createdAt: daysAgo(joinedDaysAgo || 2),
      address: { line1, city, state, postalCode },
    }
  })
  customers.push({
    id: 'demo-admin-1',
    email: 'admin@urbancart.test',
    firstName: 'Dnyaneshwar',
    lastName: 'Patil',
    fullName: 'Dnyaneshwar Patil',
    phone: '+91 98220 41100',
    role: 'ADMIN',
    status: 'ACTIVE',
    emailVerified: true,
    failedLoginCount: 0,
    lockedUntil: null,
    lastLoginAt: daysAgo(0.1, 9),
    createdAt: daysAgo(45),
    address: { line1: 'Shop 12, FC Road, Shivaji Nagar', city: 'Pune', state: 'Maharashtra', postalCode: '411005' },
  })
  return customers
}

const ORDER_SEED_PLAN = [
  { customer: 0, status: 'DELIVERED', daysAgo: 12, paymentMethod: 'upi', productIndexes: [0, 6] },
  { customer: 1, status: 'DELIVERED', daysAgo: 10, paymentMethod: 'card', productIndexes: [3] },
  { customer: 2, status: 'SHIPPED', daysAgo: 6, paymentMethod: 'netbanking', productIndexes: [1, 9] },
  { customer: 3, status: 'PROCESSING', daysAgo: 4, paymentMethod: 'upi', productIndexes: [7] },
  { customer: 4, status: 'PAID', daysAgo: 3, paymentMethod: 'card', productIndexes: [12, 15, 18] },
  { customer: 5, status: 'PROCESSING', daysAgo: 2, paymentMethod: 'cash-on-delivery', productIndexes: [4] },
  { customer: 6, status: 'DELIVERED', daysAgo: 8, paymentMethod: 'upi', productIndexes: [2, 5] },
  { customer: 7, status: 'CANCELLED', daysAgo: 7, paymentMethod: 'card', productIndexes: [8] },
  { customer: 0, status: 'RETURN_REQUESTED', daysAgo: 9, paymentMethod: 'upi', productIndexes: [11] },
  { customer: 1, status: 'REFUNDED', daysAgo: 15, paymentMethod: 'upi', productIndexes: [16] },
  { customer: 10, status: 'PENDING_PAYMENT', daysAgo: 0.6, paymentMethod: 'card', productIndexes: [20] },
  { customer: 1, status: 'SHIPPED', daysAgo: 5, paymentMethod: 'cash-on-delivery', productIndexes: [13, 17] },
  { customer: 3, status: 'DELIVERED', daysAgo: 14, paymentMethod: 'netbanking', productIndexes: [14] },
  { customer: 0, status: 'PAID', daysAgo: 0.3, paymentMethod: 'upi', productIndexes: [22, 23] },
  { customer: 4, status: 'DELIVERED', daysAgo: 18, paymentMethod: 'upi', productIndexes: [10, 19] },
  { customer: 6, status: 'PAYMENT_FAILED', daysAgo: 1.4, paymentMethod: 'card', productIndexes: [21] },
]

function paymentStatusFor(status) {
  if (status === 'PENDING_PAYMENT') return 'PENDING'
  if (status === 'PAYMENT_FAILED') return 'FAILED'
  if (status === 'REFUNDED') return 'REFUNDED'
  return 'PAID'
}

function seedOrders(customers, products) {
  return ORDER_SEED_PLAN.map((plan, index) => {
    const customer = customers[plan.customer]
    const createdAt = daysAgo(plan.daysAgo, 9 + (index % 9))
    const status = plan.status
    const shippingMethod = index % 4 === 0 ? 'express' : 'standard'
    const items = plan.productIndexes.map((productIndex, itemIndex) => {
      const product = products[productIndex % products.length]
      const variant = product.variants[(index + itemIndex) % product.variants.length]
      const quantity = ((index + itemIndex) % 2) + 1
      const unitPrice = variant.priceOverride == null ? product.price : variant.priceOverride
      return {
        id: `demo-order-item-${index + 1}-${itemIndex + 1}`,
        productId: product.id,
        variantId: variant.id,
        productName: product.name,
        productSlug: product.slug,
        image: product.images[0] || '',
        sku: variant.sku,
        color: variant.color,
        size: variant.size,
        unitPrice,
        quantity,
        lineTotal: round2(unitPrice * quantity),
      }
    })
    const subtotal = round2(items.reduce((sum, item) => sum + item.lineTotal, 0))
    const couponCode = index % 5 === 0 ? 'WELCOME10' : null
    const discount = couponCode === 'WELCOME10' ? round2(subtotal * 0.1) : 0
    const shipping = shippingMethod === 'express' ? 129 : subtotal >= 999 ? 0 : 49
    const tax = round2((subtotal - discount) * 0.18)
    const total = round2(subtotal - discount + shipping + tax)
    const hasShipment = ['SHIPPED', 'DELIVERED', 'RETURN_REQUESTED', 'RETURNED', 'REFUNDED'].includes(status)
    const orderNumber = `UC-${new Date(createdAt).getFullYear()}-${1000 + index + 1}`
    const shippedAt = hasShipment ? new Date(new Date(createdAt).getTime() + 20 * 3600 * 1000).toISOString() : null
    const deliveredAt = ['DELIVERED', 'RETURN_REQUESTED', 'RETURNED', 'REFUNDED'].includes(status)
      ? new Date(new Date(createdAt).getTime() + 3 * 24 * 3600 * 1000).toISOString()
      : null
    return {
      id: `demo-order-${index + 1}`,
      orderNumber,
      userId: customer.id,
      status,
      paymentStatus: paymentStatusFor(status),
      currency: 'INR',
      customerEmail: customer.email,
      customerName: customer.fullName,
      customerPhone: customer.phone,
      shippingLine1: customer.address.line1,
      shippingLine2: '',
      shippingCity: customer.address.city,
      shippingState: customer.address.state,
      shippingPostalCode: customer.address.postalCode,
      shippingCountry: 'IN',
      shippingMethod,
      shippingName: shippingMethod === 'express' ? 'Express delivery' : 'Standard delivery',
      paymentMethod: plan.paymentMethod,
      couponCode,
      notes: index === 4 ? 'Please ring the bell twice.' : null,
      subtotal,
      discount,
      shipping,
      tax,
      total,
      items,
      payments: [],
      shipment: hasShipment
        ? {
            carrier: 'UrbanCart Express',
            trackingNumber: `VY${orderNumber.replace(/\D/g, '')}`,
            status: deliveredAt ? 'DELIVERED' : 'SHIPPED',
            shippedAt,
            deliveredAt,
          }
        : null,
      placedAt: createdAt,
      paidAt: ['PENDING_PAYMENT', 'PAYMENT_FAILED'].includes(status) ? null : createdAt,
      cancelledAt: status === 'CANCELLED' ? new Date(new Date(createdAt).getTime() + 3600 * 1000).toISOString() : null,
      createdAt,
      updatedAt: createdAt,
    }
  }).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
}

function seedReviews(products) {
  const reviews = []
  let counter = 0
  products.slice(0, 16).forEach((product, productIndex) => {
    const productReviews = demoProducts.find((item) => item.slug === product.slug)?.reviews || []
    productReviews.slice(0, 2).forEach((review, reviewIndex) => {
      counter += 1
      const statusCycle = ['APPROVED', 'PENDING', 'APPROVED', 'REJECTED']
      reviews.push({
        id: `demo-review-${counter}`,
        productId: product.id,
        userId: `demo-customer-${((counter + productIndex) % 11) + 1}`,
        authorName: review.author,
        rating: review.rating,
        title: review.title,
        body: review.body,
        verifiedPurchase: (counter + reviewIndex) % 3 !== 0,
        status: statusCycle[counter % statusCycle.length],
        createdAt: daysAgo(counter * 1.5 + 0.4, 14),
        updatedAt: daysAgo(counter * 1.5 + 0.4, 14),
      })
    })
  })
  return reviews.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
}

function buildSeed() {
  const categories = seedCategories()
  const brands = seedBrands()
  const products = seedProducts(categories, brands)
  const customers = seedCustomers()
  const orders = seedOrders(customers, products)
  const reviews = seedReviews(products)
  const coupons = seedCoupons()
  return { version: 3, categories, brands, products, customers, orders, reviews, coupons }
}

/* ------------------------------------------------------------- persistence */

let memoryState = null

function readState() {
  if (memoryState) return memoryState
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (parsed && parsed.version === 3 && Array.isArray(parsed.products)) {
        memoryState = parsed
        return memoryState
      }
    }
  } catch {
    // Corrupt or unavailable storage falls back to an in-memory seed.
  }
  memoryState = buildSeed()
  writeState()
  return memoryState
}

function writeState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(memoryState))
  } catch {
    // The in-memory copy still works when storage is unavailable.
  }
}

export function resetDemoAdminData() {
  memoryState = buildSeed()
  writeState()
}

/* -------------------------------------------------------------- derive helpers */

function categoryOf(state, product) {
  return state.categories.find((category) => category.id === Number(product.categoryId))
}

function brandOf(state, product) {
  return state.brands.find((brand) => brand.id === Number(product.brandId))
}

function deriveProduct(state, product) {
  const variants = product.variants.map((variant) => ({
    ...variant,
    price: variant.priceOverride == null ? Number(product.price) : Number(variant.priceOverride),
    compareAtPrice: product.compareAtPrice == null ? null : Number(product.compareAtPrice),
  }))
  product.variants = variants
  product.stock = variants.filter((variant) => variant.active !== false).reduce((sum, variant) => sum + Number(variant.stock || 0), 0)
  product.inStock = product.stock > 0
  product.discountPercent =
    product.compareAtPrice && product.compareAtPrice > product.price
      ? Math.round(((product.compareAtPrice - product.price) / product.compareAtPrice) * 100)
      : 0
  const colors = []
  const sizes = []
  variants.forEach((variant) => {
    if (variant.color && !colors.some((entry) => entry.name === variant.color)) {
      colors.push({ name: variant.color, hex: variant.colorHex || '' })
    }
    if (variant.size && !sizes.some((entry) => entry.name === variant.size)) {
      sizes.push({ name: variant.size, hex: '' })
    }
  })
  return product
}

function toProductDetail(state, product) {
  deriveProduct(state, product)
  return {
    ...clone(product),
    category: categoryOf(state, product)?.name || '',
    brand: brandOf(state, product)?.name || '',
  }
}

function toProductSummary(state, product) {
  deriveProduct(state, product)
  const {
    description: _description,
    features: _features,
    specs: _specs,
    variants: _variants,
    categoryId: _categoryId,
    brandId: _brandId,
    ...summary
  } = clone(product)
  return {
    ...summary,
    category: categoryOf(state, product)?.name || '',
    brand: brandOf(state, product)?.name || '',
  }
}

function toOrderSummary(order) {
  return {
    id: order.id,
    orderNumber: order.orderNumber,
    status: order.status,
    paymentStatus: order.paymentStatus,
    itemCount: order.items.reduce((sum, item) => sum + Number(item.quantity), 0),
    currency: order.currency,
    total: Number(order.total),
    firstItemName: order.items[0]?.productName || '',
    firstItemImage: order.items[0]?.image || '',
    placedAt: order.placedAt,
    createdAt: order.createdAt,
  }
}

function toCustomer(state, customer) {
  const customerOrders = state.orders.filter((order) => order.customerEmail === customer.email)
  const totalSpent = customerOrders
    .filter((order) => CUSTOMER_SPEND_STATUSES.has(order.status))
    .reduce((sum, order) => sum + Number(order.total), 0)
  return {
    id: customer.id,
    email: customer.email,
    firstName: customer.firstName,
    lastName: customer.lastName,
    fullName: customer.fullName,
    phone: customer.phone,
    role: customer.role,
    status: customer.status,
    emailVerified: Boolean(customer.emailVerified),
    failedLoginCount: Number(customer.failedLoginCount || 0),
    lockedUntil: customer.lockedUntil || null,
    lastLoginAt: customer.lastLoginAt || null,
    createdAt: customer.createdAt,
    orderCount: customerOrders.length,
    totalSpent: round2(totalSpent),
  }
}

function inventoryRows(state) {
  const rows = []
  state.products.forEach((product) => {
    deriveProduct(state, product)
    product.variants.forEach((variant) => {
      const reservedQuantity = 0
      const quantity = Number(variant.stock || 0)
      const available = Math.max(0, quantity - reservedQuantity)
      rows.push({
        variantId: variant.id,
        sku: variant.sku,
        productId: product.id,
        productName: product.name,
        color: variant.color || '',
        size: variant.size || '',
        quantity,
        reservedQuantity,
        available,
        version: 0,
        active: variant.active !== false,
        productActive: Boolean(product.active),
        lowStock: available <= LOW_STOCK_THRESHOLD,
        updatedAt: product.updatedAt,
      })
    })
  })
  return rows
}

function findProduct(state, id) {
  const product = state.products.find((entry) => entry.id === id)
  if (!product) fail('Product not found.')
  return product
}

/* ------------------------------------------------------------------ products */

function uniqueSlug(state, raw, excludeId) {
  const base = slugify(raw) || 'product'
  let candidate = base
  let suffix = 2
  while (
    state.products.some(
      (product) => product.slug.toLowerCase() === candidate.toLowerCase() && product.id !== excludeId
    )
  ) {
    candidate = `${base}-${suffix}`
    suffix += 1
  }
  return candidate
}

function uniqueSku(state, raw, excludeVariantId) {
  const base = (slugify(raw).toUpperCase() || 'URBANCART').slice(0, 70)
  let candidate = base
  let suffix = 2
  while (
    state.products.some((product) =>
      product.variants.some(
        (variant) => variant.sku.toLowerCase() === candidate.toLowerCase() && variant.id !== excludeVariantId
      )
    )
  ) {
    candidate = `${base}-${suffix}`
    suffix += 1
  }
  return candidate
}

function validateProductPayload(state, payload) {
  if (!normalizeText(payload.name)) fail('Product name is required.')
  if (!normalizeText(payload.description)) fail('Description is required.')
  if (!state.categories.some((category) => category.id === Number(payload.categoryId))) {
    fail('Category not found.')
  }
  if (!state.brands.some((brand) => brand.id === Number(payload.brandId))) fail('Brand not found.')
  const price = Number(payload.price)
  if (!Number.isFinite(price) || price < 0) fail('Price must be zero or more.')
  if (payload.compareAtPrice != null) {
    const compareAt = Number(payload.compareAtPrice)
    if (!Number.isFinite(compareAt) || compareAt < price) {
      fail('Compare-at price must be at least the selling price.')
    }
  }
  if (!Array.isArray(payload.variants) || payload.variants.length === 0) {
    fail('Add at least one variant so the product can be sold.')
  }
  const combos = new Set()
  payload.variants.forEach((variant) => {
    const key = `${normalizeText(variant.color)}|${normalizeText(variant.size)}`.toLowerCase()
    if (combos.has(key)) fail('Each colour and size combination must be unique.')
    combos.add(key)
    if (!Number.isInteger(Number(variant.stock)) || Number(variant.stock) < 0) {
      fail('Stock must be a whole number of zero or more.')
    }
    if (variant.priceOverride != null && variant.priceOverride !== '' && Number(variant.priceOverride) < 0) {
      fail('Variant price override cannot be negative.')
    }
  })
}

function buildVariants(state, product, payloadVariants, existingVariants = []) {
  return payloadVariants.map((input, index) => {
    const existing = input.id ? existingVariants.find((variant) => variant.id === input.id) : null
    const skuBase = `${slugify(product.slug) || 'urbancart'}-${String(index + 1).padStart(3, '0')}`
    return {
      id: existing?.id || genId('demo-variant'),
      sku: uniqueSku(
        state,
        normalizeText(input.sku) || existing?.sku || skuBase,
        existing?.id
      ),
      color: normalizeText(input.color),
      colorHex: normalizeText(input.colorHex),
      size: normalizeText(input.size),
      priceOverride:
        input.priceOverride == null || input.priceOverride === '' ? null : round2(input.priceOverride),
      stock: Number(input.stock) || 0,
      active: input.active !== false,
    }
  })
}

/* -------------------------------------------------------------------- orders */

function permissionsForStatus(status) {
  return (ORDER_TRANSITIONS[status] || []).filter((target) => !PAYMENT_CONTROLLED_STATUSES.has(target))
}

export function demoOrderTransitions(status) {
  return permissionsForStatus(status)
}

/* ------------------------------------------------------------------ exports */

export async function fetchDashboard() {
  await wait(60)
  const state = readState()
  const revenue = state.orders
    .filter((order) => REVENUE_STATUSES.has(order.status))
    .reduce((sum, order) => sum + Number(order.total), 0)
  const ordersByStatus = ORDER_STATUSES.map((status) => ({
    status,
    count: state.orders.filter((order) => order.status === status).length,
  }))
  const unitsByProduct = new Map()
  state.orders
    .filter((order) => REVENUE_STATUSES.has(order.status))
    .forEach((order) => {
      order.items.forEach((item) => {
        unitsByProduct.set(item.productName, (unitsByProduct.get(item.productName) || 0) + Number(item.quantity))
      })
    })
  const topProducts = [...unitsByProduct.entries()]
    .map(([name, unitsSold]) => ({ name, unitsSold }))
    .sort((a, b) => b.unitsSold - a.unitsSold)
    .slice(0, 5)
  const inventory = inventoryRows(state)
  return {
    totalRevenue: round2(revenue),
    totalOrders: state.orders.length,
    totalCustomers: state.customers.filter((customer) => customer.role === 'CUSTOMER' && customer.status === 'ACTIVE').length,
    totalProducts: state.products.filter((product) => product.active).length,
    lowStockItems: inventory.filter((item) => item.lowStock && item.active && item.productActive).length,
    pendingReviews: state.reviews.filter((review) => review.status === 'PENDING').length,
    ordersByStatus,
    recentOrders: [...state.orders]
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, 5)
      .map(toOrderSummary),
    topProducts,
    catalog: { categories: state.categories.length, brands: state.brands.length },
    generatedAt: nowIso(),
    demoOrderTransitions: ORDER_TRANSITIONS,
  }
}

export async function fetchOrders({ status = '', search = '', page = 0, size = 10 } = {}) {
  await wait(80)
  const state = readState()
  const term = normalizeText(search).toLowerCase()
  const rows = [...state.orders]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .filter((order) => !status || status === 'ALL' || order.status === status)
    .filter((order) => {
      if (!term) return true
      return [order.orderNumber, order.customerEmail, order.customerName, order.firstItemName]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(term)) ||
        order.items.some((item) => item.productName.toLowerCase().includes(term))
    })
    .map(toOrderSummary)
  return paginate(rows, page, size)
}

export async function fetchOrder(id) {
  await wait(70)
  const state = readState()
  const order = state.orders.find((entry) => entry.id === id)
  if (!order) fail('Order not found.')
  return { ...clone(order), allowedTransitions: permissionsForStatus(order.status) }
}

export async function updateOrderStatus(id, { status, carrier, trackingNumber, note } = {}) {
  await wait(120)
  const state = readState()
  const order = state.orders.find((entry) => entry.id === id)
  if (!order) fail('Order not found.')
  const target = normalizeText(status).toUpperCase()
  if (!ORDER_STATUSES.includes(target)) fail('Unknown order status.')
  if (PAYMENT_CONTROLLED_STATUSES.has(target)) {
    fail('Payment states are controlled by the payment workflow only.')
  }
  if (order.status === target) return { ...clone(order), allowedTransitions: permissionsForStatus(order.status) }
  if (!(ORDER_TRANSITIONS[order.status] || []).includes(target)) {
    fail(`Order cannot move from ${order.status} to ${target}.`)
  }
  const timestamp = nowIso()
  if (target === 'SHIPPED') {
    order.shipment = {
      carrier: normalizeText(carrier) || 'UrbanCart Express',
      trackingNumber: normalizeText(trackingNumber) || `VY${order.orderNumber.replace(/\D/g, '')}`,
      status: 'SHIPPED',
      shippedAt: order.shipment?.shippedAt || timestamp,
      deliveredAt: null,
    }
  } else if (target === 'DELIVERED') {
    order.shipment = {
      carrier: order.shipment?.carrier || 'UrbanCart Express',
      trackingNumber: order.shipment?.trackingNumber || `VY${order.orderNumber.replace(/\D/g, '')}`,
      status: 'DELIVERED',
      shippedAt: order.shipment?.shippedAt || timestamp,
      deliveredAt: timestamp,
    }
  } else if (target === 'CANCELLED') {
    order.cancelledAt = timestamp
  }
  if (note) order.notes = [order.notes, note].filter(Boolean).join(' | ')
  order.status = target
  order.updatedAt = timestamp
  writeState()
  return { ...clone(order), allowedTransitions: permissionsForStatus(order.status) }
}

export async function fetchProducts({
  search = '',
  category = '',
  brand = '',
  sort = 'newest',
  page = 0,
  size = 10,
} = {}) {
  await wait(80)
  const state = readState()
  const term = normalizeText(search).toLowerCase()
  let rows = state.products
    .filter((product) => {
      if (!term) return true
      return [product.name, product.slug, product.tagline, product.badge]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(term))
    })
    .filter((product) => !category || category === 'ALL' || categoryOf(state, product)?.name === category)
    .filter((product) => !brand || brand === 'ALL' || brandOf(state, product)?.name === brand)
    .map((product) => toProductSummary(state, product))

  const sorters = {
    newest: (a, b) => new Date(b.createdAt) - new Date(a.createdAt),
    'price-asc': (a, b) => a.price - b.price,
    'price-desc': (a, b) => b.price - a.price,
    rating: (a, b) => b.rating - a.rating,
    name: (a, b) => a.name.localeCompare(b.name),
  }
  rows = [...rows].sort(sorters[sort] || sorters.newest)
  return paginate(rows, page, size)
}

export async function fetchProduct(id) {
  await wait(70)
  const state = readState()
  return toProductDetail(state, findProduct(state, id))
}

export async function createProduct(payload) {
  await wait(120)
  const state = readState()
  validateProductPayload(state, payload)
  const slug = uniqueSlug(state, payload.slug || payload.name, null)
  const product = {
    id: genId('demo-product'),
    slug,
    name: normalizeText(payload.name),
    tagline: normalizeText(payload.tagline),
    description: normalizeText(payload.description),
    categoryId: Number(payload.categoryId),
    brandId: Number(payload.brandId),
    price: round2(payload.price),
    compareAtPrice: payload.compareAtPrice == null || payload.compareAtPrice === '' ? null : round2(payload.compareAtPrice),
    badge: normalizeText(payload.badge) || null,
    rating: 0,
    reviewCount: 0,
    featured: Boolean(payload.featured),
    newArrival: Boolean(payload.newArrival),
    active: payload.active !== false,
    images: (payload.images || []).map(normalizeText).filter(Boolean),
    features: (payload.features || []).map(normalizeText).filter(Boolean),
    specs: payload.specs || {},
    variants: [],
    createdAt: nowIso(),
    updatedAt: nowIso(),
  }
  product.variants = buildVariants(state, product, payload.variants)
  deriveProduct(state, product)
  state.products.unshift(product)
  writeState()
  return toProductDetail(state, product)
}

export async function updateProduct(id, payload) {
  await wait(120)
  const state = readState()
  const product = findProduct(state, id)
  validateProductPayload(state, payload)
  const nextSlug = uniqueSlug(state, payload.slug || payload.name, product.id)
  const previousVariants = product.variants
  product.slug = nextSlug
  product.name = normalizeText(payload.name)
  product.tagline = normalizeText(payload.tagline)
  product.description = normalizeText(payload.description)
  product.categoryId = Number(payload.categoryId)
  product.brandId = Number(payload.brandId)
  product.price = round2(payload.price)
  product.compareAtPrice =
    payload.compareAtPrice == null || payload.compareAtPrice === '' ? null : round2(payload.compareAtPrice)
  product.badge = normalizeText(payload.badge) || null
  product.featured = Boolean(payload.featured)
  product.newArrival = Boolean(payload.newArrival)
  product.active = payload.active !== false
  product.images = (payload.images || []).map(normalizeText).filter(Boolean)
  product.features = (payload.features || []).map(normalizeText).filter(Boolean)
  product.specs = payload.specs || {}
  const nextVariants = buildVariants(state, product, payload.variants, previousVariants)
  const keptIds = new Set(nextVariants.map((variant) => variant.id))
  // Variants omitted from the edit are retired, matching the server behaviour.
  previousVariants.forEach((variant) => {
    if (!keptIds.has(variant.id)) {
      variant.active = false
    }
  })
  const retired = previousVariants.filter((variant) => !keptIds.has(variant.id))
  product.variants = [...nextVariants, ...retired.map((variant) => ({ ...variant }))]
  product.updatedAt = nowIso()
  deriveProduct(state, product)
  writeState()
  return toProductDetail(state, product)
}

export async function deleteProduct(id) {
  await wait(90)
  const state = readState()
  const product = findProduct(state, id)
  product.active = false
  product.updatedAt = nowIso()
  writeState()
  return null
}

/* ----------------------------------------------------------------- inventory */

export async function fetchInventory({ lowStockOnly = false, page = 0, size = 10 } = {}) {
  await wait(70)
  const state = readState()
  const rows = inventoryRows(state)
    .filter((row) => !lowStockOnly || row.lowStock)
    .sort((a, b) => a.available - b.available || a.productName.localeCompare(b.productName))
  return paginate(rows, page, size)
}

export async function setInventoryStock(variantId, quantity) {
  await wait(100)
  const state = readState()
  const row = inventoryRows(state).find((entry) => entry.variantId === variantId)
  if (!row) fail('Inventory record not found.')
  const nextQuantity = Number(quantity)
  if (!Number.isInteger(nextQuantity) || nextQuantity < 0) fail('Stock must be a whole number of zero or more.')
  if (nextQuantity < row.reservedQuantity) {
    fail(`Stock cannot be below the ${row.reservedQuantity} units reserved by open orders.`)
  }
  for (const product of state.products) {
    const variant = product.variants.find((entry) => entry.id === variantId)
    if (variant) {
      variant.stock = nextQuantity
      product.updatedAt = nowIso()
      break
    }
  }
  writeState()
  return inventoryRows(state).find((entry) => entry.variantId === variantId)
}

/* ----------------------------------------------------------------- customers */

export async function fetchCustomers({ search = '', role = '', status = '', page = 0, size = 10 } = {}) {
  await wait(70)
  const state = readState()
  const term = normalizeText(search).toLowerCase()
  const rows = state.customers
    .map((customer) => toCustomer(state, customer))
    .filter((customer) => !role || role === 'ALL' || customer.role === role)
    .filter((customer) => !status || status === 'ALL' || customer.status === status)
    .filter((customer) => {
      if (!term) return true
      return [customer.email, customer.firstName, customer.lastName, customer.fullName, customer.phone]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(term))
    })
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
  return paginate(rows, page, size)
}

export async function updateCustomerStatus(id, status) {
  await wait(100)
  const state = readState()
  const customer = state.customers.find((entry) => entry.id === id)
  if (!customer) fail('Customer not found.')
  const target = normalizeText(status).toUpperCase()
  if (!['ACTIVE', 'DISABLED', 'LOCKED'].includes(target)) fail('Status must be ACTIVE, DISABLED or LOCKED.')
  if (customer.role === 'ADMIN' && target !== 'ACTIVE') {
    fail('Administrator accounts cannot be disabled from this endpoint.')
  }
  customer.status = target
  if (target === 'ACTIVE') {
    customer.failedLoginCount = 0
    customer.lockedUntil = null
  }
  writeState()
  return toCustomer(state, customer)
}

/* ------------------------------------------------------------------- reviews */

export async function fetchReviews({ status = '', page = 0, size = 10 } = {}) {
  await wait(70)
  const state = readState()
  const rows = [...state.reviews]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .filter((review) => !status || status === 'ALL' || review.status === status)
  return paginate(rows, page, size)
}

export async function moderateReview(id, status) {
  await wait(90)
  const state = readState()
  const review = state.reviews.find((entry) => entry.id === id)
  if (!review) fail('Review not found.')
  const target = normalizeText(status).toUpperCase()
  if (!['APPROVED', 'REJECTED'].includes(target)) fail('Status must be APPROVED or REJECTED.')
  review.status = target
  review.updatedAt = nowIso()
  writeState()
  return clone(review)
}

/* ------------------------------------------------------------------- coupons */

function validateCoupon(state, payload, excludeId) {
  const code = normalizeText(payload.code).toUpperCase()
  if (!/^[A-Za-z0-9_-]+$/.test(code)) fail('Use letters, digits, - or _ only for the coupon code.')
  if (!normalizeText(payload.label)) fail('Coupon label is required.')
  if (state.coupons.some((coupon) => coupon.code.toUpperCase() === code && coupon.id !== excludeId)) {
    fail('A coupon with this code already exists.')
  }
  const type = normalizeText(payload.type).toUpperCase()
  if (!['PERCENT', 'FIXED', 'SHIPPING'].includes(type)) fail('Coupon type must be PERCENT, FIXED or SHIPPING.')
  const value = Number(payload.value)
  if (!Number.isFinite(value) || value < 0) fail('Coupon value must be zero or more.')
  if (type === 'PERCENT' && (value <= 0 || value > 100)) fail('Percentage coupons must be between 0 and 100.')
  if (type === 'SHIPPING' && value !== 0) fail('Shipping coupons must have a value of 0.')
  const minSubtotal = payload.minSubtotal == null || payload.minSubtotal === '' ? 0 : Number(payload.minSubtotal)
  if (!Number.isFinite(minSubtotal) || minSubtotal < 0) fail('Minimum subtotal must be zero or more.')
  if (payload.usageLimit != null && payload.usageLimit !== '' && (!Number.isInteger(Number(payload.usageLimit)) || Number(payload.usageLimit) < 1)) {
    fail('Usage limit must be a whole number of 1 or more.')
  }
  if (payload.startsAt && payload.expiresAt && new Date(payload.expiresAt) <= new Date(payload.startsAt)) {
    fail('Expiry must be after the start date.')
  }
  return { code, value: round2(value), minSubtotal: round2(minSubtotal), type }
}

export async function fetchCoupons() {
  await wait(60)
  const state = readState()
  return [...state.coupons].sort((a, b) => a.code.localeCompare(b.code)).map(clone)
}

export async function createCoupon(payload) {
  await wait(100)
  const state = readState()
  const normalized = validateCoupon(state, payload, null)
  const coupon = {
    id: genId('demo-coupon'),
    code: normalized.code,
    type: normalized.type,
    value: normalized.value,
    minSubtotal: normalized.minSubtotal,
    label: normalizeText(payload.label),
    active: payload.active !== false,
    startsAt: payload.startsAt || null,
    expiresAt: payload.expiresAt || null,
    usageLimit: payload.usageLimit == null || payload.usageLimit === '' ? null : Number(payload.usageLimit),
    usedCount: 0,
    createdAt: nowIso(),
  }
  state.coupons.push(coupon)
  writeState()
  return clone(coupon)
}

export async function updateCoupon(id, payload) {
  await wait(100)
  const state = readState()
  const coupon = state.coupons.find((entry) => entry.id === id)
  if (!coupon) fail('Coupon not found.')
  const normalized = validateCoupon(state, payload, id)
  coupon.code = normalized.code
  coupon.type = normalized.type
  coupon.value = normalized.value
  coupon.minSubtotal = normalized.minSubtotal
  coupon.label = normalizeText(payload.label)
  coupon.active = payload.active !== false
  coupon.startsAt = payload.startsAt || null
  coupon.expiresAt = payload.expiresAt || null
  coupon.usageLimit = payload.usageLimit == null || payload.usageLimit === '' ? null : Number(payload.usageLimit)
  writeState()
  return clone(coupon)
}

export async function deleteCoupon(id) {
  await wait(80)
  const state = readState()
  const index = state.coupons.findIndex((entry) => entry.id === id)
  if (index === -1) fail('Coupon not found.')
  state.coupons.splice(index, 1)
  writeState()
  return null
}

/* ------------------------------------------------------ categories & brands */

function toCategory(state, category) {
  return {
    ...category,
    productCount: state.products.filter(
      (product) => product.categoryId === category.id && product.active
    ).length,
  }
}

function toBrand(state, brand) {
  return {
    ...brand,
    productCount: state.products.filter((product) => product.brandId === brand.id && product.active).length,
  }
}

export async function fetchCategories() {
  await wait(50)
  const state = readState()
  return [...state.categories]
    .sort((a, b) => a.name.localeCompare(b.name))
    .map((category) => toCategory(state, category))
}

export async function createCategory(payload) {
  await wait(90)
  const state = readState()
  const name = normalizeText(payload.name)
  if (!name) fail('Category name is required.')
  const slug = slugify(payload.slug || name)
  if (state.categories.some((category) => category.slug.toLowerCase() === slug.toLowerCase())) {
    fail('A category with this slug already exists.')
  }
  if (state.categories.some((category) => category.name.toLowerCase() === name.toLowerCase())) {
    fail('A category with this name already exists.')
  }
  const category = {
    id: Math.max(0, ...state.categories.map((entry) => Number(entry.id))) + 1,
    name,
    slug,
    description: normalizeText(payload.description),
    imageUrl: normalizeText(payload.imageUrl),
  }
  state.categories.push(category)
  writeState()
  return toCategory(state, category)
}

export async function updateCategory(id, payload) {
  await wait(90)
  const state = readState()
  const category = state.categories.find((entry) => entry.id === Number(id))
  if (!category) fail('Category not found.')
  const name = normalizeText(payload.name)
  if (!name) fail('Category name is required.')
  const slug = slugify(payload.slug || name)
  if (state.categories.some((entry) => entry.slug.toLowerCase() === slug.toLowerCase() && entry.id !== category.id)) {
    fail('A category with this slug already exists.')
  }
  category.name = name
  category.slug = slug
  category.description = normalizeText(payload.description)
  category.imageUrl = normalizeText(payload.imageUrl)
  writeState()
  return toCategory(state, category)
}

export async function deleteCategory(id) {
  await wait(80)
  const state = readState()
  const category = state.categories.find((entry) => entry.id === Number(id))
  if (!category) fail('Category not found.')
  if (state.products.some((product) => product.categoryId === category.id)) {
    fail("Move or delete this category's products first.")
  }
  state.categories = state.categories.filter((entry) => entry.id !== category.id)
  writeState()
  return null
}

export async function fetchBrands() {
  await wait(50)
  const state = readState()
  return [...state.brands].sort((a, b) => a.name.localeCompare(b.name)).map((brand) => toBrand(state, brand))
}

export async function createBrand(payload) {
  await wait(90)
  const state = readState()
  const name = normalizeText(payload.name)
  if (!name) fail('Brand name is required.')
  const slug = slugify(payload.slug || name)
  if (state.brands.some((brand) => brand.slug.toLowerCase() === slug.toLowerCase())) {
    fail('A brand with this slug already exists.')
  }
  const brand = {
    id: Math.max(0, ...state.brands.map((entry) => Number(entry.id))) + 1,
    name,
    slug,
    logoUrl: normalizeText(payload.logoUrl),
  }
  state.brands.push(brand)
  writeState()
  return toBrand(state, brand)
}

export async function updateBrand(id, payload) {
  await wait(90)
  const state = readState()
  const brand = state.brands.find((entry) => entry.id === Number(id))
  if (!brand) fail('Brand not found.')
  const name = normalizeText(payload.name)
  if (!name) fail('Brand name is required.')
  const slug = slugify(payload.slug || name)
  if (state.brands.some((entry) => entry.slug.toLowerCase() === slug.toLowerCase() && entry.id !== brand.id)) {
    fail('A brand with this slug already exists.')
  }
  brand.name = name
  brand.slug = slug
  brand.logoUrl = normalizeText(payload.logoUrl)
  writeState()
  return toBrand(state, brand)
}

export async function deleteBrand(id) {
  await wait(80)
  const state = readState()
  const brand = state.brands.find((entry) => entry.id === Number(id))
  if (!brand) fail('Brand not found.')
  if (state.products.some((product) => product.brandId === brand.id)) {
    fail("Move or delete this brand's products first.")
  }
  state.brands = state.brands.filter((entry) => entry.id !== brand.id)
  writeState()
  return null
}

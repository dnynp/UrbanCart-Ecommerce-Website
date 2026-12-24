/**
 * API-mode admin client. Every function talks to the Spring Boot admin
 * endpoints under `/api/v1/admin/**` (ADMIN role required) and returns the
 * camelCase view models the admin pages render. The same function names and
 * shapes are implemented locally by `adminDemo.js` so the UI never branches on
 * the data source.
 */
import { apiRequest, apiRequestWithMeta } from './http'
import { mapProductSummary } from './mappers'
import { allowedOrderTransitions } from '@/utils/admin'

function toNumber(value, fallback = 0) {
  if (value === null || value === undefined || value === '') return fallback
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : fallback
}

function withQuery(path, params = {}) {
  const search = new URLSearchParams()
  Object.entries(params).forEach(([key, value]) => {
    if (value === undefined || value === null || value === '' || value === 'ALL') return
    search.set(key, String(value))
  })
  const query = search.toString()
  return query ? `${path}?${query}` : path
}

/* -------------------------------------------------------------------- orders */

function mapOrderSummary(dto) {
  return {
    id: dto.id,
    orderNumber: dto.orderNumber,
    status: dto.status,
    paymentStatus: dto.paymentStatus,
    itemCount: toNumber(dto.itemCount),
    currency: dto.currency || 'INR',
    total: toNumber(dto.total),
    firstItemName: dto.firstItemName || '',
    firstItemImage: dto.firstItemImage || '',
    placedAt: dto.placedAt || dto.createdAt || null,
    createdAt: dto.createdAt || null,
  }
}

function mapOrderDetail(dto) {
  const items = (dto.items || []).map((item) => ({
    ...item,
    unitPrice: toNumber(item.unitPrice),
    quantity: toNumber(item.quantity),
    lineTotal: toNumber(item.lineTotal),
  }))
  return {
    ...dto,
    subtotal: toNumber(dto.subtotal),
    discount: toNumber(dto.discount),
    shipping: toNumber(dto.shipping),
    tax: toNumber(dto.tax),
    total: toNumber(dto.total),
    items,
    allowedTransitions: allowedOrderTransitions(dto.status),
  }
}

/* ------------------------------------------------------------------ products */

function mapProductDetail(dto) {
  const price = toNumber(dto.price)
  return {
    ...dto,
    categoryId: dto.categoryId == null ? null : toNumber(dto.categoryId),
    brandId: dto.brandId == null ? null : toNumber(dto.brandId),
    price,
    compareAtPrice: dto.compareAtPrice == null ? null : toNumber(dto.compareAtPrice),
    discountPercent: toNumber(dto.discountPercent),
    rating: toNumber(dto.rating),
    reviewCount: toNumber(dto.reviewCount),
    stock: toNumber(dto.stock),
    images: Array.isArray(dto.images) ? dto.images : [],
    features: Array.isArray(dto.features) ? dto.features : [],
    specs: dto.specs || {},
    variants: (dto.variants || []).map((variant) => {
      const variantPrice = variant.price == null ? price : toNumber(variant.price)
      return {
        id: variant.id,
        sku: variant.sku || '',
        color: variant.color || '',
        colorHex: variant.colorHex || '',
        size: variant.size || '',
        price: variantPrice,
        priceOverride: variantPrice === price ? null : variantPrice,
        compareAtPrice: variant.compareAtPrice == null ? null : toNumber(variant.compareAtPrice),
        stock: toNumber(variant.stock),
        active: variant.active !== false,
      }
    }),
  }
}

function productRequest(payload) {
  const compareAtPrice =
    payload.compareAtPrice === null || payload.compareAtPrice === undefined || payload.compareAtPrice === ''
      ? null
      : toNumber(payload.compareAtPrice)
  return {
    name: String(payload.name || '').trim(),
    slug: String(payload.slug || '').trim() || undefined,
    tagline: String(payload.tagline || '').trim(),
    description: String(payload.description || '').trim(),
    price: toNumber(payload.price),
    compareAtPrice,
    badge: payload.badge ? String(payload.badge).trim() : null,
    featured: Boolean(payload.featured),
    newArrival: Boolean(payload.newArrival),
    active: payload.active !== false,
    categoryId: toNumber(payload.categoryId),
    brandId: toNumber(payload.brandId),
    images: (payload.images || []).map((image) => String(image).trim()).filter(Boolean),
    features: (payload.features || []).map((feature) => String(feature).trim()).filter(Boolean),
    specs: payload.specs || {},
    variants: (payload.variants || []).map((variant) => ({
      id: variant.id || undefined,
      color: String(variant.color || '').trim(),
      colorHex: String(variant.colorHex || '').trim(),
      size: String(variant.size || '').trim(),
      sku: String(variant.sku || '').trim() || undefined,
      priceOverride:
        variant.priceOverride === null || variant.priceOverride === undefined || variant.priceOverride === ''
          ? null
          : toNumber(variant.priceOverride),
      stock: toNumber(variant.stock),
      active: variant.active !== false,
    })),
  }
}

/* ----------------------------------------------------------------- inventory */

function mapInventoryItem(dto) {
  return {
    ...dto,
    quantity: toNumber(dto.quantity),
    reservedQuantity: toNumber(dto.reservedQuantity),
    available: toNumber(dto.available),
    version: toNumber(dto.version),
    active: Boolean(dto.active),
    productActive: Boolean(dto.productActive),
    lowStock: Boolean(dto.lowStock),
  }
}

/* ----------------------------------------------------------------- customers */

function mapCustomer(dto) {
  return {
    ...dto,
    emailVerified: Boolean(dto.emailVerified),
    failedLoginCount: toNumber(dto.failedLoginCount),
    orderCount: toNumber(dto.orderCount),
    totalSpent: toNumber(dto.totalSpent),
  }
}

/* ------------------------------------------------------------------- reviews */

function mapReview(dto) {
  return {
    ...dto,
    rating: toNumber(dto.rating),
    verifiedPurchase: Boolean(dto.verifiedPurchase),
  }
}

/* ------------------------------------------------------------------- coupons */

function mapCoupon(dto) {
  return {
    ...dto,
    value: toNumber(dto.value),
    minSubtotal: toNumber(dto.minSubtotal),
    usedCount: toNumber(dto.usedCount),
    usageLimit: dto.usageLimit == null ? null : toNumber(dto.usageLimit),
    active: Boolean(dto.active),
  }
}

function couponRequest(payload) {
  return {
    code: String(payload.code || '').trim().toUpperCase(),
    type: String(payload.type || '').toUpperCase(),
    value: toNumber(payload.value),
    minSubtotal: toNumber(payload.minSubtotal),
    label: String(payload.label || '').trim(),
    active: payload.active !== false,
    startsAt: payload.startsAt || null,
    expiresAt: payload.expiresAt || null,
    usageLimit:
      payload.usageLimit === null || payload.usageLimit === undefined || payload.usageLimit === ''
        ? null
        : toNumber(payload.usageLimit),
  }
}

/* ------------------------------------------------------------------ catalogue */

function mapCategory(dto) {
  return { ...dto, id: toNumber(dto.id), productCount: toNumber(dto.productCount) }
}

function mapBrand(dto) {
  return { ...dto, id: toNumber(dto.id), productCount: toNumber(dto.productCount) }
}

/* ---------------------------------------------------------------- dashboard */

export async function fetchDashboard() {
  const dto = await apiRequest('/admin/dashboard')
  return {
    totalRevenue: toNumber(dto.totalRevenue),
    totalOrders: toNumber(dto.totalOrders),
    totalCustomers: toNumber(dto.totalCustomers),
    totalProducts: toNumber(dto.totalProducts),
    lowStockItems: toNumber(dto.lowStockItems),
    pendingReviews: toNumber(dto.pendingReviews),
    ordersByStatus: (dto.ordersByStatus || []).map((entry) => ({
      status: entry.status,
      count: toNumber(entry.count),
    })),
    recentOrders: (dto.recentOrders || []).map(mapOrderSummary),
    topProducts: (dto.topProducts || []).map((entry) => ({
      name: entry.name,
      unitsSold: toNumber(entry.unitsSold),
    })),
    catalog: dto.catalog || {},
    generatedAt: dto.generatedAt || new Date().toISOString(),
  }
}

/* -------------------------------------------------------------------- orders */

export async function fetchOrders({ status = '', search = '', page = 0, size = 10 } = {}) {
  const { data, meta } = await apiRequestWithMeta(
    withQuery('/admin/orders', { status, search, page, size })
  )
  return { data: (data || []).map(mapOrderSummary), meta }
}

export async function fetchOrder(id) {
  return mapOrderDetail(await apiRequest(`/admin/orders/${encodeURIComponent(id)}`))
}

export async function updateOrderStatus(id, { status, carrier, trackingNumber, note } = {}) {
  const dto = await apiRequest(`/admin/orders/${encodeURIComponent(id)}/status`, {
    method: 'PATCH',
    body: { status, carrier: carrier || undefined, trackingNumber: trackingNumber || undefined, note: note || undefined },
  })
  return mapOrderDetail(dto)
}

/* ------------------------------------------------------------------ products */

export async function fetchProducts({
  search = '',
  category = '',
  brand = '',
  sort = 'newest',
  page = 0,
  size = 10,
} = {}) {
  const { data, meta } = await apiRequestWithMeta(
    withQuery('/admin/products', { search, category, brand, sort, page, size })
  )
  return { data: (data || []).map(mapProductSummary), meta }
}

export async function fetchProduct(id) {
  return mapProductDetail(await apiRequest(`/admin/products/${encodeURIComponent(id)}`))
}

export async function createProduct(payload) {
  return mapProductDetail(
    await apiRequest('/admin/products', { method: 'POST', body: productRequest(payload) })
  )
}

export async function updateProduct(id, payload) {
  return mapProductDetail(
    await apiRequest(`/admin/products/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: productRequest(payload),
    })
  )
}

export async function deleteProduct(id) {
  await apiRequest(`/admin/products/${encodeURIComponent(id)}`, { method: 'DELETE' })
  return null
}

/* ----------------------------------------------------------------- inventory */

export async function fetchInventory({ lowStockOnly = false, page = 0, size = 10 } = {}) {
  const { data, meta } = await apiRequestWithMeta(
    withQuery('/admin/inventory', { lowStockOnly: Boolean(lowStockOnly), page, size })
  )
  return { data: (data || []).map(mapInventoryItem), meta }
}

export async function setInventoryStock(variantId, quantity) {
  return mapInventoryItem(
    await apiRequest(`/admin/inventory/${encodeURIComponent(variantId)}`, {
      method: 'PUT',
      body: { quantity: toNumber(quantity) },
    })
  )
}

/* ----------------------------------------------------------------- customers */

export async function fetchCustomers({ search = '', role = '', status = '', page = 0, size = 10 } = {}) {
  const { data, meta } = await apiRequestWithMeta(
    withQuery('/admin/customers', { search, role, status, page, size })
  )
  return { data: (data || []).map(mapCustomer), meta }
}

export async function updateCustomerStatus(id, status) {
  return mapCustomer(
    await apiRequest(`/admin/customers/${encodeURIComponent(id)}/status`, {
      method: 'PATCH',
      body: { status },
    })
  )
}

/* ------------------------------------------------------------------- reviews */

export async function fetchReviews({ status = '', page = 0, size = 10 } = {}) {
  const { data, meta } = await apiRequestWithMeta(
    withQuery('/admin/reviews', { status, page, size })
  )
  return { data: (data || []).map(mapReview), meta }
}

export async function moderateReview(id, status) {
  return mapReview(
    await apiRequest(`/admin/reviews/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: { status },
    })
  )
}

/* ------------------------------------------------------------------- coupons */

export async function fetchCoupons() {
  return (await apiRequest('/admin/coupons')).map(mapCoupon)
}

export async function createCoupon(payload) {
  return mapCoupon(
    await apiRequest('/admin/coupons', { method: 'POST', body: couponRequest(payload) })
  )
}

export async function updateCoupon(id, payload) {
  return mapCoupon(
    await apiRequest(`/admin/coupons/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: couponRequest(payload),
    })
  )
}

export async function deleteCoupon(id) {
  await apiRequest(`/admin/coupons/${encodeURIComponent(id)}`, { method: 'DELETE' })
  return null
}

/* ------------------------------------------------------ categories & brands */

export async function fetchCategories() {
  const data = await apiRequest('/categories', { auth: false })
  return (data || []).map(mapCategory)
}

export async function createCategory(payload) {
  const dto = await apiRequest('/admin/categories', {
    method: 'POST',
    body: {
      name: payload.name.trim(),
      slug: payload.slug?.trim() || undefined,
      description: payload.description?.trim() || '',
      imageUrl: payload.imageUrl?.trim() || undefined,
    },
  })
  return mapCategory(dto)
}

export async function updateCategory(id, payload) {
  const dto = await apiRequest(`/admin/categories/${encodeURIComponent(id)}`, {
    method: 'PUT',
    body: {
      name: payload.name.trim(),
      slug: payload.slug?.trim() || undefined,
      description: payload.description?.trim() || '',
      imageUrl: payload.imageUrl?.trim() || undefined,
    },
  })
  return mapCategory(dto)
}

export async function deleteCategory(id) {
  await apiRequest(`/admin/categories/${encodeURIComponent(id)}`, { method: 'DELETE' })
  return null
}

export async function fetchBrands() {
  const data = await apiRequest('/brands', { auth: false })
  return (data || []).map(mapBrand)
}

export async function createBrand(payload) {
  const dto = await apiRequest('/admin/brands', {
    method: 'POST',
    body: {
      name: payload.name.trim(),
      slug: payload.slug?.trim() || undefined,
      logoUrl: payload.logoUrl?.trim() || undefined,
    },
  })
  return mapBrand(dto)
}

export async function updateBrand(id, payload) {
  const dto = await apiRequest(`/admin/brands/${encodeURIComponent(id)}`, {
    method: 'PUT',
    body: {
      name: payload.name.trim(),
      slug: payload.slug?.trim() || undefined,
      logoUrl: payload.logoUrl?.trim() || undefined,
    },
  })
  return mapBrand(dto)
}

export async function deleteBrand(id) {
  await apiRequest(`/admin/brands/${encodeURIComponent(id)}`, { method: 'DELETE' })
  return null
}

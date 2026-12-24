import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  createBrand,
  createCategory,
  createCoupon,
  createProduct,
  deleteCoupon,
  deleteProduct,
  fetchBrands,
  fetchCategories,
  fetchCoupons,
  fetchCustomers,
  fetchDashboard,
  fetchInventory,
  fetchOrder,
  fetchOrders,
  fetchProduct,
  fetchProducts,
  fetchReviews,
  moderateReview,
  setInventoryStock,
  updateCoupon,
  updateCustomerStatus,
  updateOrderStatus,
  updateProduct,
} from './adminApi'

let requests = []

function respond(data, meta) {
  return {
    ok: true,
    status: 200,
    text: async () => JSON.stringify(meta === undefined ? { success: true, data } : { success: true, data, meta }),
  }
}

function lastRequestBody() {
  return JSON.parse(requests[requests.length - 1].options.body)
}

beforeEach(() => {
  requests = []
  global.fetch = vi.fn(async (url, options) => {
    requests.push({ url, options })
    const respondWith = handlers(url, options)
    return respondWith
  })
})

afterEach(() => {
  vi.restoreAllMocks()
})

function handlers(url, options = {}) {
  const method = options.method || 'GET'
  if (url.endsWith('/admin/dashboard')) {
    return respond({
      totalRevenue: '125000.50',
      totalOrders: 16,
      totalCustomers: 9,
      totalProducts: 25,
      lowStockItems: 2,
      pendingReviews: 3,
      ordersByStatus: [{ status: 'PAID', count: 3 }],
      recentOrders: [{ id: 'o1', orderNumber: 'UC-2026-1001', status: 'PAID', paymentStatus: 'PAID', itemCount: 2, total: '3500' }],
      topProducts: [{ name: 'Halcyon Pro', unitsSold: '7' }],
      catalog: { categories: 5, brands: 6 },
      generatedAt: '2026-01-01T00:00:00.000Z',
    })
  }
  if (url.includes('/admin/orders?')) {
    return respond(
      [{ id: 'o1', orderNumber: 'UC-2026-1001', status: 'PAID', paymentStatus: 'PAID', itemCount: '2', total: '3500', firstItemName: 'Lamp' }],
      { page: 0, size: 5, totalElements: 1, totalPages: 1, hasNext: false }
    )
  }
  if (url.endsWith('/admin/orders/o1') && method === 'GET') {
    return respond({
      id: 'o1',
      orderNumber: 'UC-2026-1001',
      status: 'PAID',
      subtotal: '3000',
      discount: '100',
      shipping: '0',
      tax: '522',
      total: '3422',
      items: [{ id: 'i1', unitPrice: '3000', quantity: '1', lineTotal: '3000' }],
      shipment: null,
    })
  }
  if (url.endsWith('/admin/orders/o1/status') && method === 'PATCH') {
    return respond({ id: 'o1', orderNumber: 'UC-2026-1001', status: 'PROCESSING', subtotal: '3000', discount: 0, shipping: 0, tax: 0, total: '3000', items: [] })
  }
  if (url.includes('/admin/products?')) {
    return respond(
      [{ id: 'p1', slug: 'lamp', name: 'Lamp', price: '2490', compareAtPrice: '2990', stock: '4', active: true, images: ['/a.jpg'] }],
      { page: 0, size: 10, totalElements: 1, totalPages: 1 }
    )
  }
  if (url.endsWith('/admin/products') && method === 'POST') {
    return respond({ id: 'p2', slug: 'new-product', name: lastRequestBody().name, price: '1000', stock: '3', active: true, categoryId: 1, brandId: 2, variants: [{ id: 'v1', sku: 'S1', price: '1000', stock: 3, active: true }] })
  }
  if (url.endsWith('/admin/products/p1') && method === 'PUT') {
    return respond({ id: 'p1', slug: 'lamp', name: lastRequestBody().name, price: '2600', stock: '4', active: true, variants: [] })
  }
  if (url.endsWith('/admin/products/p1') && method === 'DELETE') {
    return respond(null)
  }
  if (url.endsWith('/admin/products/p1')) {
    return respond({
      id: 'p1',
      slug: 'lamp',
      name: 'Lamp',
      price: '2490',
      compareAtPrice: '2990',
      categoryId: '1',
      brandId: '2',
      stock: '4',
      active: true,
      images: ['/a.jpg'],
      features: ['Dimmable'],
      specs: { Material: 'Brass' },
      variants: [
        { id: 'v1', sku: 'S1', color: 'Black', size: 'M', price: '2490', stock: '3', active: true },
        { id: 'v2', sku: 'S2', color: 'White', size: 'M', price: '2690', stock: '1', active: false },
      ],
    })
  }
  if (url.includes('/admin/inventory?')) {
    return respond([{ variantId: 'v1', sku: 'S1', productName: 'Lamp', quantity: '3', reservedQuantity: '0', available: '3', version: '1', active: true, productActive: true, lowStock: true }], { page: 0, size: 10, totalElements: 1, totalPages: 1 })
  }
  if (url.endsWith('/admin/inventory/v1') && method === 'PUT') {
    return respond({ variantId: 'v1', sku: 'S1', productName: 'Lamp', quantity: lastRequestBody().quantity, reservedQuantity: 0, available: 12, version: 2, active: true, productActive: true, lowStock: false })
  }
  if (url.includes('/admin/customers?')) {
    return respond([{ id: 'c1', email: 'asha@example.in', role: 'CUSTOMER', status: 'ACTIVE', emailVerified: 1, failedLoginCount: '0', orderCount: '2', totalSpent: '4000' }], { page: 0, size: 10, totalElements: 1, totalPages: 1 })
  }
  if (url.endsWith('/admin/customers/c1/status')) {
    return respond({ id: 'c1', email: 'asha@example.in', role: 'CUSTOMER', status: lastRequestBody().status, emailVerified: true, failedLoginCount: 0, orderCount: 2, totalSpent: 4000 })
  }
  if (url.includes('/admin/reviews?')) {
    return respond([{ id: 'r1', productId: 'p1', authorName: 'Asha', rating: '5', title: 'Lovely', body: 'Great', verifiedPurchase: 1, status: 'PENDING' }], { page: 0, size: 10, totalElements: 1, totalPages: 1 })
  }
  if (url.endsWith('/admin/reviews/r1')) {
    return respond({ id: 'r1', productId: 'p1', authorName: 'Asha', rating: 5, title: 'Lovely', body: 'Great', verifiedPurchase: true, status: lastRequestBody().status })
  }
  if (url.endsWith('/admin/coupons') && method === 'GET') {
    return respond([{ id: 'k1', code: 'WELCOME10', type: 'PERCENT', value: '10', minSubtotal: '0', label: '10% off', active: true, usedCount: '2', usageLimit: null }])
  }
  if (url.endsWith('/admin/coupons') && method === 'POST') {
    return respond({ id: 'k2', code: lastRequestBody().code, type: 'PERCENT', value: '15', minSubtotal: '999', label: 'Festive', active: true, usedCount: 0, usageLimit: 50 })
  }
  if (url.endsWith('/admin/coupons/k2') && method === 'PUT') {
    return respond({ id: 'k2', code: lastRequestBody().code, type: 'FIXED', value: '100', minSubtotal: '0', label: 'Flat', active: false, usedCount: 0, usageLimit: null })
  }
  if (url.endsWith('/admin/coupons/k2') && method === 'DELETE') {
    return respond(null)
  }
  if (url === '/api/v1/categories') {
    return respond([{ id: '1', name: 'Audio', slug: 'audio', productCount: '4' }])
  }
  if (url === '/api/v1/brands') {
    return respond([{ id: '2', name: 'Aural', slug: 'aural', productCount: '3' }])
  }
  if (url.endsWith('/admin/categories') && method === 'POST') {
    return respond({ id: 6, name: lastRequestBody().name, slug: 'desk', productCount: 0 })
  }
  if (url.endsWith('/admin/brands') && method === 'POST') {
    return respond({ id: 7, name: lastRequestBody().name, slug: 'northlight', productCount: 0 })
  }
  throw new Error(`Unhandled request ${method} ${url}`)
}

describe('adminApi client', () => {
  it('maps the dashboard payload', async () => {
    const dashboard = await fetchDashboard()
    expect(dashboard).toMatchObject({
      totalRevenue: 125000.5,
      totalOrders: 16,
      totalCustomers: 9,
      totalProducts: 25,
      lowStockItems: 2,
      pendingReviews: 3,
      ordersByStatus: [{ status: 'PAID', count: 3 }],
      topProducts: [{ name: 'Halcyon Pro', unitsSold: 7 }],
      catalog: { categories: 5, brands: 6 },
    })
    expect(dashboard.recentOrders[0]).toMatchObject({ id: 'o1', itemCount: 2, total: 3500 })
  })

  it('builds order queries and maps pagination', async () => {
    const result = await fetchOrders({ status: 'PAID', search: 'UC', page: 0, size: 5 })
    expect(requests[0].url).toBe('/api/v1/admin/orders?status=PAID&search=UC&page=0&size=5')
    expect(result.meta).toMatchObject({ page: 0, totalElements: 1 })
    expect(result.data[0]).toMatchObject({ id: 'o1', itemCount: 2, total: 3500 })

    await fetchOrders({ status: '', search: '', page: 2, size: 10 })
    expect(requests[1].url).toBe('/api/v1/admin/orders?page=2&size=10')
  })

  it('maps order detail totals and derives allowed transitions', async () => {
    const order = await fetchOrder('o1')
    expect(order).toMatchObject({ subtotal: 3000, discount: 100, tax: 522, total: 3422 })
    expect(order.items[0]).toMatchObject({ unitPrice: 3000, quantity: 1, lineTotal: 3000 })
    expect(order.allowedTransitions).toEqual(['PROCESSING', 'CANCELLED'])
  })

  it('sends order status updates and payment-controlled targets are never offered', async () => {
    const updated = await updateOrderStatus('o1', { status: 'PROCESSING', note: 'Packed' })
    expect(requests[0].options.method).toBe('PATCH')
    expect(requests[0].url).toBe('/api/v1/admin/orders/o1/status')
    expect(lastRequestBody()).toEqual({ status: 'PROCESSING', note: 'Packed' })
    expect(updated.status).toBe('PROCESSING')
    expect(updated.allowedTransitions).toEqual(['SHIPPED', 'CANCELLED'])
  })

  it('maps product list, detail and variants', async () => {
    const list = await fetchProducts({ search: 'lamp', category: 'Audio', brand: '', sort: 'newest', page: 0, size: 10 })
    expect(requests[0].url).toBe('/api/v1/admin/products?search=lamp&category=Audio&sort=newest&page=0&size=10')
    expect(list.meta).toMatchObject({ totalElements: 1 })
    expect(list.data[0]).toMatchObject({ id: 'p1', price: 2490, stock: 4, active: true })

    const detail = await fetchProduct('p1')
    expect(detail).toMatchObject({ categoryId: 1, brandId: 2, stock: 4, compareAtPrice: 2990 })
    expect(detail.variants[0]).toMatchObject({ price: 2490, priceOverride: null, stock: 3, active: true })
    expect(detail.variants[1]).toMatchObject({ price: 2690, priceOverride: 2690, stock: 1, active: false })
  })

  it('cleans product writes and trims blank fields', async () => {
    const created = await createProduct({
      name: '  New Product ',
      slug: '  ',
      tagline: ' ',
      description: ' Nice ',
      categoryId: '1',
      brandId: '2',
      price: '1000',
      compareAtPrice: '',
      badge: '',
      active: true,
      images: [' /a.jpg ', ''],
      features: [' Dimmable '],
      specs: { Material: 'Brass' },
      variants: [{ color: ' Black ', colorHex: ' ', size: ' M ', sku: ' ', priceOverride: '', stock: '3', active: true }],
    })
    expect(lastRequestBody()).toEqual({
      name: 'New Product',
      slug: undefined,
      tagline: '',
      description: 'Nice',
      price: 1000,
      compareAtPrice: null,
      badge: null,
      featured: false,
      newArrival: false,
      active: true,
      categoryId: 1,
      brandId: 2,
      images: ['/a.jpg'],
      features: ['Dimmable'],
      specs: { Material: 'Brass' },
      variants: [
        {
          id: undefined,
          color: 'Black',
          colorHex: '',
          size: 'M',
          sku: undefined,
          priceOverride: null,
          stock: 3,
          active: true,
        },
      ],
    })
    expect(created.id).toBe('p2')

    await updateProduct('p1', { name: 'Renamed', price: 2600, categoryId: 1, brandId: 2, variants: [] })
    expect(requests[1].options.method).toBe('PUT')
    expect(lastRequestBody().name).toBe('Renamed')

    await deleteProduct('p1')
    expect(requests[2].options.method).toBe('DELETE')
    expect(requests[2].url).toBe('/api/v1/admin/products/p1')
  })

  it('maps inventory and stock adjustments', async () => {
    const inventory = await fetchInventory({ lowStockOnly: true, page: 0, size: 10 })
    expect(requests[0].url).toBe('/api/v1/admin/inventory?lowStockOnly=true&page=0&size=10')
    expect(inventory.data[0]).toMatchObject({ variantId: 'v1', quantity: 3, available: 3, lowStock: true })

    const updated = await setInventoryStock('v1', 12)
    expect(requests[1].url).toBe('/api/v1/admin/inventory/v1')
    expect(requests[1].options.method).toBe('PUT')
    expect(lastRequestBody()).toEqual({ quantity: 12 })
    expect(updated).toMatchObject({ quantity: 12, available: 12, lowStock: false })
  })

  it('maps customers and status changes', async () => {
    const customers = await fetchCustomers({ search: 'asha', role: '', status: 'ACTIVE', page: 0, size: 10 })
    expect(requests[0].url).toBe('/api/v1/admin/customers?search=asha&status=ACTIVE&page=0&size=10')
    expect(customers.data[0]).toMatchObject({ orderCount: 2, totalSpent: 4000, emailVerified: true })

    const updated = await updateCustomerStatus('c1', 'DISABLED')
    expect(requests[1].options.method).toBe('PATCH')
    expect(lastRequestBody()).toEqual({ status: 'DISABLED' })
    expect(updated.status).toBe('DISABLED')
  })

  it('maps reviews and moderation', async () => {
    const reviews = await fetchReviews({ status: 'PENDING', page: 0, size: 10 })
    expect(requests[0].url).toBe('/api/v1/admin/reviews?status=PENDING&page=0&size=10')
    expect(reviews.data[0]).toMatchObject({ rating: 5, verifiedPurchase: true })

    const moderated = await moderateReview('r1', 'APPROVED')
    expect(requests[1].options.method).toBe('PATCH')
    expect(requests[1].url).toBe('/api/v1/admin/reviews/r1')
    expect(lastRequestBody()).toEqual({ status: 'APPROVED' })
    expect(moderated.status).toBe('APPROVED')
  })

  it('maps coupons and coupon writes', async () => {
    const coupons = await fetchCoupons()
    expect(coupons[0]).toMatchObject({ code: 'WELCOME10', value: 10, usedCount: 2, usageLimit: null })

    await createCoupon(couponPayload())
    expect(requests[1].url).toBe('/api/v1/admin/coupons')
    expect(lastRequestBody()).toEqual({
      code: 'FESTIVE15',
      type: 'PERCENT',
      value: 15,
      minSubtotal: 999,
      label: 'Festive',
      active: true,
      startsAt: null,
      expiresAt: null,
      usageLimit: 50,
    })

    const updated = await updateCoupon('k2', {
      ...couponPayload(),
      type: 'FIXED',
      value: 100,
      minSubtotal: null,
      usageLimit: null,
      active: false,
    })
    expect(requests[2].options.method).toBe('PUT')
    expect(lastRequestBody()).toMatchObject({ type: 'FIXED', value: 100, minSubtotal: 0, usageLimit: null, active: false })
    expect(updated).toMatchObject({ id: 'k2', active: false })

    await deleteCoupon('k2')
    expect(requests[3].options.method).toBe('DELETE')
    expect(requests[3].url).toBe('/api/v1/admin/coupons/k2')
  })

  it('reads public category and brand lists and writes through admin endpoints', async () => {
    const categories = await fetchCategories()
    expect(requests[0].url).toBe('/api/v1/categories')
    expect(requests[0].options.headers.Authorization).toBeUndefined()
    expect(categories[0]).toMatchObject({ id: 1, productCount: 4 })

    const brands = await fetchBrands()
    expect(requests[1].url).toBe('/api/v1/brands')
    expect(brands[0]).toMatchObject({ id: 2, productCount: 3 })

    const category = await createCategory({ name: 'Desk', slug: '', description: 'Lamps', imageUrl: '' })
    expect(requests[2].url).toBe('/api/v1/admin/categories')
    expect(lastRequestBody()).toEqual({ name: 'Desk', slug: undefined, description: 'Lamps', imageUrl: undefined })
    expect(category.id).toBe(6)

    const brand = await createBrand({ name: 'Northlight', slug: '', logoUrl: '' })
    expect(requests[3].url).toBe('/api/v1/admin/brands')
    expect(lastRequestBody()).toEqual({ name: 'Northlight', slug: undefined, logoUrl: undefined })
    expect(brand.id).toBe(7)
  })
})

function couponPayload(overrides = {}) {
  return {
    code: 'festive15',
    label: 'Festive',
    type: 'PERCENT',
    value: 15,
    minSubtotal: 999,
    usageLimit: 50,
    startsAt: '',
    expiresAt: '',
    active: true,
    ...overrides,
  }
}

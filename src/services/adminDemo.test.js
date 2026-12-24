import { beforeEach, describe, expect, it } from 'vitest'
import {
  createBrand,
  createCategory,
  createCoupon,
  createProduct,
  deleteBrand,
  deleteCategory,
  deleteCoupon,
  deleteProduct,
  demoOrderTransitions,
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
  resetDemoAdminData,
  setInventoryStock,
  updateBrand,
  updateCategory,
  updateCoupon,
  updateCustomerStatus,
  updateOrderStatus,
  updateProduct,
} from './adminDemo'

function productPayload(overrides = {}) {
  return {
    name: 'Test Studio Lamp',
    slug: '',
    tagline: 'Warm light for late nights.',
    description: 'A dimmable desk lamp with a brass arm.',
    categoryId: 1,
    brandId: 1,
    price: 2490,
    compareAtPrice: 2990,
    badge: 'new',
    featured: true,
    newArrival: true,
    active: true,
    images: ['/products/lamp.jpg'],
    features: ['Dimmable'],
    specs: { Material: 'Brass' },
    variants: [
      { color: 'Obsidian', colorHex: '#101418', size: 'One size', sku: '', priceOverride: null, stock: 5, active: true },
      { color: 'Ivory', colorHex: '#f4efe6', size: 'One size', sku: '', priceOverride: 2690, stock: 0, active: true },
    ],
    ...overrides,
  }
}

function couponPayload(overrides = {}) {
  return {
    code: 'FESTIVE15',
    label: '15% off festive picks',
    type: 'PERCENT',
    value: 15,
    minSubtotal: 999,
    usageLimit: 50,
    startsAt: null,
    expiresAt: null,
    active: true,
    ...overrides,
  }
}

beforeEach(() => {
  resetDemoAdminData()
})

describe('demo admin dashboard', () => {
  it('summarises the seeded store', async () => {
    const dashboard = await fetchDashboard()
    expect(dashboard.totalOrders).toBe(16)
    expect(dashboard.totalProducts).toBe(25)
    expect(dashboard.totalCustomers).toBeGreaterThan(0)
    expect(dashboard.totalRevenue).toBeGreaterThan(0)
    expect(dashboard.pendingReviews).toBeGreaterThan(0)
    expect(dashboard.lowStockItems).toBeGreaterThanOrEqual(0)
    expect(dashboard.recentOrders).toHaveLength(5)
    expect(dashboard.ordersByStatus).toHaveLength(10)
    expect(dashboard.ordersByStatus.reduce((sum, entry) => sum + entry.count, 0)).toBe(16)
    expect(dashboard.topProducts.length).toBeGreaterThan(0)
    expect(dashboard.catalog.categories).toBeGreaterThan(0)
    expect(dashboard.catalog.brands).toBeGreaterThan(0)
    expect(Number.isNaN(new Date(dashboard.generatedAt).getTime())).toBe(false)

    const recentTimestamps = dashboard.recentOrders.map((order) => new Date(order.placedAt).getTime())
    expect([...recentTimestamps].sort((a, b) => b - a)).toEqual(recentTimestamps)
  })
})

describe('demo admin orders', () => {
  it('searches, filters and paginates orders', async () => {
    const firstPage = await fetchOrders({ page: 0, size: 5 })
    expect(firstPage.data).toHaveLength(5)
    expect(firstPage.meta).toMatchObject({ page: 0, size: 5, totalElements: 16, totalPages: 4, hasNext: true })

    const secondPage = await fetchOrders({ page: 1, size: 5 })
    expect(secondPage.data[0].id).not.toBe(firstPage.data[0].id)

    const searchTerm = firstPage.data[0].orderNumber
    const byNumber = await fetchOrders({ search: searchTerm })
    expect(byNumber.data).toHaveLength(1)
    expect(byNumber.data[0].orderNumber).toBe(searchTerm)

    const delivered = await fetchOrders({ status: 'DELIVERED', size: 50 })
    expect(delivered.data.length).toBeGreaterThan(0)
    delivered.data.forEach((order) => expect(order.status).toBe('DELIVERED'))

    expect((await fetchOrders({ search: 'no-such-order-xyz' })).data).toEqual([])
  })

  it('exposes only non-payment transitions and advances fulfilment', async () => {
    const processing = (await fetchOrders({ status: 'PROCESSING' })).data[0]
    const detail = await fetchOrder(processing.id)
    expect(detail.allowedTransitions).toEqual(demoOrderTransitions('PROCESSING'))
    expect(detail.allowedTransitions).toEqual(['SHIPPED', 'CANCELLED'])
    expect(detail.allowedTransitions).not.toContain('PAID')

    const shipped = await updateOrderStatus(processing.id, {
      status: 'SHIPPED',
      carrier: 'BlueDart',
      trackingNumber: 'BD12345',
      note: 'Handed to courier',
    })
    expect(shipped.status).toBe('SHIPPED')
    expect(shipped.shipment).toMatchObject({
      carrier: 'BlueDart',
      trackingNumber: 'BD12345',
      status: 'SHIPPED',
    })
    expect(shipped.allowedTransitions).toEqual(['DELIVERED'])
    expect(shipped.notes).toContain('Handed to courier')
  })

  it('rejects payment-controlled targets, skipped steps and unknown orders', async () => {
    const paid = (await fetchOrders({ status: 'PAID' })).data[0]
    await expect(updateOrderStatus(paid.id, { status: 'PAID' })).rejects.toThrow(
      'Payment states are controlled by the payment workflow only.'
    )
    await expect(updateOrderStatus(paid.id, { status: 'PAID' })).rejects.toThrow()
    await expect(updateOrderStatus(paid.id, { status: 'DELIVERED' })).rejects.toThrow(
      'Order cannot move from PAID to DELIVERED.'
    )
    await expect(updateOrderStatus(paid.id, { status: 'NOPE' })).rejects.toThrow('Unknown order status.')
    await expect(updateOrderStatus('missing-order', { status: 'PROCESSING' })).rejects.toThrow('Order not found.')
    await expect(fetchOrder('missing-order')).rejects.toThrow('Order not found.')
  })

  it('is idempotent when the target status matches the current one', async () => {
    const shipped = (await fetchOrders({ status: 'SHIPPED' })).data[0]
    const same = await updateOrderStatus(shipped.id, { status: 'SHIPPED' })
    expect(same.status).toBe('SHIPPED')
    expect(same.orderNumber).toBe(shipped.orderNumber)
  })
})

describe('demo admin products', () => {
  it('lists, searches and filters the catalogue', async () => {
    const page = await fetchProducts({ page: 0, size: 10 })
    expect(page.data).toHaveLength(10)
    expect(page.meta.totalElements).toBe(25)
    expect(page.meta.totalPages).toBe(3)

    const sample = page.data[0]
    const categories = await fetchCategories()
    const brands = await fetchBrands()
    const byCategory = await fetchProducts({ category: sample.category, size: 100 })
    expect(byCategory.data.length).toBeGreaterThan(0)
    byCategory.data.forEach((product) => expect(product.category).toBe(sample.category))

    const byBrand = await fetchProducts({ brand: sample.brand, size: 100 })
    byBrand.data.forEach((product) => expect(product.brand).toBe(sample.brand))

    const bySearch = await fetchProducts({ search: sample.slug, size: 100 })
    expect(bySearch.data.some((product) => product.id === sample.id)).toBe(true)

    expect(categories.some((category) => category.name === sample.category)).toBe(true)
    expect(brands.some((brand) => brand.name === sample.brand)).toBe(true)
  })

  it('creates a product with generated slug, SKUs and variant totals', async () => {
    const created = await createProduct(productPayload({ slug: '' }))
    expect(created.id).toBeTruthy()
    expect(created.slug).toBe('test-studio-lamp')
    expect(created.category).toBe((await fetchCategories()).find((category) => category.id === 1).name)
    expect(created.variants).toHaveLength(2)
    expect(created.variants[0].sku).toContain('TEST-STUDIO-LAMP')
    expect(created.variants[0].sku).not.toBe(created.variants[1].sku)
    expect(created.variants[1].price).toBe(2690)
    expect(created.stock).toBe(5)
    expect(created.discountPercent).toBe(17)

    const detail = await fetchProduct(created.id)
    expect(detail.name).toBe('Test Studio Lamp')
    expect(detail.variants[0].priceOverride).toBeNull()

    // A second product with the same name gets a unique slug.
    const duplicate = await createProduct(productPayload({ slug: 'test-studio-lamp' }))
    expect(duplicate.slug).toBe('test-studio-lamp-2')
  })

  it('validates product payloads', async () => {
    await expect(createProduct(productPayload({ name: '  ' }))).rejects.toThrow('Product name is required.')
    await expect(createProduct(productPayload({ description: '' }))).rejects.toThrow('Description is required.')
    await expect(createProduct(productPayload({ categoryId: 999 }))).rejects.toThrow('Category not found.')
    await expect(createProduct(productPayload({ brandId: 999 }))).rejects.toThrow('Brand not found.')
    await expect(createProduct(productPayload({ price: -1 }))).rejects.toThrow('Price must be zero or more.')
    await expect(createProduct(productPayload({ compareAtPrice: 100 }))).rejects.toThrow(
      'Compare-at price must be at least the selling price.'
    )
    await expect(createProduct(productPayload({ variants: [] }))).rejects.toThrow(
      'Add at least one variant so the product can be sold.'
    )
    await expect(
      createProduct(
        productPayload({
          variants: [
            { color: 'Black', size: 'M', stock: 1 },
            { color: 'black', size: 'm', stock: 2 },
          ],
        })
      )
    ).rejects.toThrow('Each colour and size combination must be unique.')
    await expect(
      createProduct(productPayload({ variants: [{ color: 'Black', size: 'M', stock: -1 }] }))
    ).rejects.toThrow('Stock must be a whole number of zero or more.')
    await expect(
      createProduct(productPayload({ variants: [{ color: 'Black', size: 'M', stock: 1, priceOverride: -5 }] }))
    ).rejects.toThrow('Variant price override cannot be negative.')
  })

  it('updates a product and retires removed variants', async () => {
    const created = await createProduct(productPayload())
    const keptVariantId = created.variants[0].id
    const updated = await updateProduct(created.id, {
      ...productPayload({ name: 'Renamed Studio Lamp', price: 2990, compareAtPrice: 3490 }),
      variants: [
        {
          id: keptVariantId,
          color: 'Obsidian',
          colorHex: '#101418',
          size: 'One size',
          sku: created.variants[0].sku,
          priceOverride: null,
          stock: 9,
          active: true,
        },
      ],
    })
    expect(updated.name).toBe('Renamed Studio Lamp')
    expect(updated.price).toBe(2990)
    expect(updated.variants[0].id).toBe(keptVariantId)
    expect(updated.variants[0].stock).toBe(9)
    // The omitted variant is kept for order history but marked inactive.
    const retired = updated.variants.find((variant) => variant.id === created.variants[1].id)
    expect(retired).toBeDefined()
    expect(retired.active).toBe(false)
    expect(updated.stock).toBe(9)

    await expect(updateProduct('missing-product', productPayload())).rejects.toThrow('Product not found.')
  })

  it('deactivates instead of hard-deleting products', async () => {
    const target = (await fetchProducts({ size: 1 })).data[0]
    await deleteProduct(target.id)
    const fetched = await fetchProduct(target.id)
    expect(fetched.active).toBe(false)
    const dashboard = await fetchDashboard()
    expect(dashboard.totalProducts).toBe(24)
    // Inactive products remain visible to admins for re-activation.
    const listed = await fetchProducts({ search: target.slug, size: 100 })
    expect(listed.data.some((product) => product.id === target.id && product.active === false)).toBe(true)
    await expect(deleteProduct('missing-product')).rejects.toThrow('Product not found.')
  })
})

describe('demo admin inventory', () => {
  it('filters low-stock lines and adjusts stock', async () => {
    const all = await fetchInventory({ size: 100 })
    expect(all.data.length).toBeGreaterThan(0)

    const low = await fetchInventory({ lowStockOnly: true, size: 100 })
    expect(low.data.length).toBeGreaterThan(0)
    low.data.forEach((row) => expect(row.lowStock).toBe(true))

    const target = all.data.find((row) => row.quantity > 12)
    const updated = await setInventoryStock(target.variantId, 3)
    expect(updated.quantity).toBe(3)
    expect(updated.available).toBe(3)
    expect(updated.lowStock).toBe(true)

    const raised = await setInventoryStock(target.variantId, 40)
    expect(raised.quantity).toBe(40)
    expect(raised.lowStock).toBe(false)

    const refreshed = await fetchProduct(target.productId)
    const variant = refreshed.variants.find((entry) => entry.id === target.variantId)
    expect(variant.stock).toBe(40)

    await expect(setInventoryStock(target.variantId, -1)).rejects.toThrow(
      'Stock must be a whole number of zero or more.'
    )
    await expect(setInventoryStock('missing-variant', 5)).rejects.toThrow('Inventory record not found.')
  })
})

describe('demo admin customers', () => {
  it('lists customers with order aggregates and role filters', async () => {
    const customers = await fetchCustomers({ size: 100 })
    expect(customers.meta.totalElements).toBe(12)
    customers.data.forEach((customer) => {
      expect(customer.orderCount).toBeGreaterThanOrEqual(0)
      expect(customer.totalSpent).toBeGreaterThanOrEqual(0)
      expect(['ACTIVE', 'DISABLED', 'LOCKED']).toContain(customer.status)
    })

    const admins = await fetchCustomers({ role: 'ADMIN' })
    expect(admins.data).toHaveLength(1)
    expect(admins.data[0].email).toBe('admin@urbancart.test')

    const locked = await fetchCustomers({ status: 'LOCKED', size: 100 })
    locked.data.forEach((customer) => expect(customer.status).toBe('LOCKED'))

    const search = await fetchCustomers({ search: 'aarav', size: 100 })
    expect(search.data).toHaveLength(1)
    expect(search.data[0].email).toBe('aarav.kulkarni@example.in')
  })

  it('updates customer status but protects administrator accounts', async () => {
    const admin = (await fetchCustomers({ role: 'ADMIN' })).data[0]
    await expect(updateCustomerStatus(admin.id, 'DISABLED')).rejects.toThrow(
      'Administrator accounts cannot be disabled from this endpoint.'
    )
    expect((await updateCustomerStatus(admin.id, 'ACTIVE')).status).toBe('ACTIVE')

    const customer = (await fetchCustomers({ search: 'isha.deshmukh' })).data[0]
    const disabled = await updateCustomerStatus(customer.id, 'DISABLED')
    expect(disabled.status).toBe('DISABLED')
    const restored = await updateCustomerStatus(customer.id, 'ACTIVE')
    expect(restored.status).toBe('ACTIVE')

    await expect(updateCustomerStatus(customer.id, 'BANNED')).rejects.toThrow(
      'Status must be ACTIVE, DISABLED or LOCKED.'
    )
    await expect(updateCustomerStatus('missing-customer', 'ACTIVE')).rejects.toThrow('Customer not found.')
  })
})

describe('demo admin reviews', () => {
  it('filters by moderation status and moderates reviews', async () => {
    const pending = await fetchReviews({ status: 'PENDING', size: 100 })
    expect(pending.data.length).toBeGreaterThan(0)
    pending.data.forEach((review) => expect(review.status).toBe('PENDING'))

    const target = pending.data[0]
    const approved = await moderateReview(target.id, 'APPROVED')
    expect(approved.status).toBe('APPROVED')

    const stillPending = await fetchReviews({ status: 'PENDING', size: 100 })
    expect(stillPending.data.some((review) => review.id === target.id)).toBe(false)

    const rejected = await moderateReview(target.id, 'REJECTED')
    expect(rejected.status).toBe('REJECTED')

    await expect(moderateReview(target.id, 'PENDING')).rejects.toThrow('Status must be APPROVED or REJECTED.')
    await expect(moderateReview('missing-review', 'APPROVED')).rejects.toThrow('Review not found.')
  })
})

describe('demo admin coupons', () => {
  it('ships seeded coupons', async () => {
    const coupons = await fetchCoupons()
    expect(coupons.map((coupon) => coupon.code)).toEqual(['FREESHIP', 'SAVE20', 'WELCOME10'])
    const save20 = coupons.find((coupon) => coupon.code === 'SAVE20')
    expect(save20).toMatchObject({ type: 'FIXED', value: 300, minSubtotal: 1999 })
  })

  it('creates, updates and deletes coupons with validation', async () => {
    const created = await createCoupon(couponPayload({ code: 'festive15' }))
    expect(created).toMatchObject({
      code: 'FESTIVE15',
      type: 'PERCENT',
      value: 15,
      minSubtotal: 999,
      usageLimit: 50,
      active: true,
      usedCount: 0,
    })
    await expect(createCoupon(couponPayload())).rejects.toThrow('A coupon with this code already exists.')
    await expect(createCoupon(couponPayload({ code: 'bad code' }))).rejects.toThrow(
      'Use letters, digits, - or _ only for the coupon code.'
    )
    await expect(createCoupon(couponPayload({ code: 'NEW1', label: ' ' }))).rejects.toThrow(
      'Coupon label is required.'
    )
    await expect(createCoupon(couponPayload({ code: 'NEW2', type: 'BOGUS' }))).rejects.toThrow(
      'Coupon type must be PERCENT, FIXED or SHIPPING.'
    )
    await expect(createCoupon(couponPayload({ code: 'NEW3', value: 120 }))).rejects.toThrow(
      'Percentage coupons must be between 0 and 100.'
    )
    await expect(createCoupon(couponPayload({ code: 'NEW4', type: 'SHIPPING', value: 10 }))).rejects.toThrow(
      'Shipping coupons must have a value of 0.'
    )
    await expect(
      createCoupon(
        couponPayload({
          code: 'NEW5',
          startsAt: '2026-02-01T00:00:00.000Z',
          expiresAt: '2026-01-01T00:00:00.000Z',
        })
      )
    ).rejects.toThrow('Expiry must be after the start date.')

    const updated = await updateCoupon(
      created.id,
      couponPayload({ code: 'FESTIVE20', value: 20, active: false, usageLimit: null })
    )
    expect(updated).toMatchObject({ id: created.id, code: 'FESTIVE20', value: 20, active: false, usageLimit: null })

    await expect(updateCoupon('missing-coupon', couponPayload({ code: 'GHOST' }))).rejects.toThrow(
      'Coupon not found.'
    )

    await deleteCoupon(created.id)
    const remaining = await fetchCoupons()
    expect(remaining.some((coupon) => coupon.id === created.id)).toBe(false)
    await expect(deleteCoupon(created.id)).rejects.toThrow('Coupon not found.')
  })
})

describe('demo admin catalogue', () => {
  it('creates, updates and deletes empty categories', async () => {
    const category = await createCategory({
      name: 'Desk Setup',
      slug: '',
      description: 'Lamps, stands and organisers',
      imageUrl: '/products/desk.jpg',
    })
    expect(category).toMatchObject({ name: 'Desk Setup', slug: 'desk-setup', productCount: 0 })

    await expect(createCategory({ name: 'Desk Setup', slug: '' })).rejects.toThrow(
      'A category with this slug already exists.'
    )
    await expect(createCategory({ name: '   ' })).rejects.toThrow('Category name is required.')

    const updated = await updateCategory(category.id, {
      name: 'Workspace',
      slug: 'desk-setup-updated',
      description: 'Updated description',
      imageUrl: '',
    })
    expect(updated).toMatchObject({ id: category.id, name: 'Workspace', slug: 'desk-setup-updated' })
    // Updating to another category's slug is rejected.
    const existing = (await fetchCategories()).find((entry) => entry.name !== 'Workspace')
    await expect(
      updateCategory(category.id, { name: 'Workspace', slug: existing.slug, description: '', imageUrl: '' })
    ).rejects.toThrow('A category with this slug already exists.')
    await expect(deleteCategory(existing.id)).rejects.toThrow("Move or delete this category's products first.")

    await deleteCategory(category.id)
    expect((await fetchCategories()).some((entry) => entry.id === category.id)).toBe(false)
    await expect(deleteCategory(category.id)).rejects.toThrow('Category not found.')
    await expect(updateCategory('missing', { name: 'Nope' })).rejects.toThrow('Category not found.')
  })

  it('creates, updates and deletes empty brands', async () => {
    const brand = await createBrand({ name: 'Northlight', slug: '', logoUrl: '/brands/northlight.svg' })
    expect(brand).toMatchObject({ name: 'Northlight', slug: 'northlight', productCount: 0 })

    await expect(createBrand({ name: 'Northlight', slug: '' })).rejects.toThrow(
      'A brand with this slug already exists.'
    )
    await expect(createBrand({ name: '' })).rejects.toThrow('Brand name is required.')

    const updated = await updateBrand(brand.id, { name: 'Northlight Studio', slug: 'northlight-studio', logoUrl: '' })
    expect(updated).toMatchObject({ id: brand.id, name: 'Northlight Studio', slug: 'northlight-studio' })

    const existing = (await fetchBrands()).find((entry) => entry.name !== 'Northlight Studio')
    await expect(deleteBrand(existing.id)).rejects.toThrow("Move or delete this brand's products first.")

    await deleteBrand(brand.id)
    expect((await fetchBrands()).some((entry) => entry.id === brand.id)).toBe(false)
    await expect(deleteBrand(brand.id)).rejects.toThrow('Brand not found.')
    await expect(updateBrand('missing', { name: 'Nope' })).rejects.toThrow('Brand not found.')
  })
})

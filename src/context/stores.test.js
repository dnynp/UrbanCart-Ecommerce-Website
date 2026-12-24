import { beforeEach, describe, expect, it } from 'vitest'
import { useCartStore, getLineKey } from './cartStore'
import { useWishlistStore } from './wishlistStore'
import { useRecentStore } from './recentStore'
import { useThemeStore } from './themeStore'
import { useAuthStore } from './authStore'
import { useOrderStore } from './orderStore'
import { getProductById, getProductBySlug, products } from '@/data/products'
import { buildCartLines } from '@/utils/cart'
import { calculateCartTotals } from '@/utils/pricing'
import { MAX_LINE_QUANTITY, RECENTLY_VIEWED_LIMIT } from '@/utils/constants'

const headphones = getProductBySlug('halcyon-pro-headphones')
const tee = getProductBySlug('everyday-organic-tee')
const soldOut = products.find((product) => product.stock <= 0)

beforeEach(() => {
  useCartStore.setState({ items: [], couponCode: '' })
  useWishlistStore.setState({ ids: [] })
  useRecentStore.setState({ ids: [] })
  useThemeStore.setState({ theme: 'dark' })
  useAuthStore.setState({ user: null })
  useOrderStore.setState({ orders: [] })
})

describe('cart store', () => {
  it('adds a product with its default options and merges identical lines', () => {
    const first = useCartStore.getState().addItem(tee)
    expect(first.ok).toBe(true)
    expect(useCartStore.getState().items).toHaveLength(1)

    const existing = useCartStore.getState().items[0]
    const expectedKey = getLineKey({
      productId: tee.id,
      color: tee.colors[0].name,
      size: tee.sizes[0].name,
    })
    expect(existing.key).toBe(expectedKey)
    expect(existing.color).toBe(tee.colors[0].name)
    expect(existing.size).toBe(tee.sizes[0].name)

    useCartStore.getState().addItem(tee, { quantity: 2 })
    expect(useCartStore.getState().items).toHaveLength(1)
    expect(useCartStore.getState().items[0].quantity).toBe(3)
  })

  it('handles products without size options using an empty size', () => {
    useCartStore.getState().addItem(headphones)
    const existing = useCartStore.getState().items[0]
    expect(existing.size).toBe('')
    expect(existing.key).toBe(
      getLineKey({ productId: headphones.id, color: headphones.colors[0].name, size: '' })
    )
  })

  it('keeps different colour or size combinations as separate lines', () => {
    useCartStore.getState().addItem(tee, { color: tee.colors[0].name, size: tee.sizes[0].name })
    useCartStore.getState().addItem(tee, { color: tee.colors[1].name, size: tee.sizes[0].name })
    useCartStore.getState().addItem(tee, { color: tee.colors[0].name, size: tee.sizes[1].name })
    expect(useCartStore.getState().items).toHaveLength(3)
  })

  it('caps line quantity at the lower of stock and the max per order', () => {
    const product = getProductById(1)
    const cap = Math.min(MAX_LINE_QUANTITY, product.stock)
    const result = useCartStore.getState().addItem(product, { quantity: cap + 5 })
    expect(result.ok).toBe(true)
    expect(result.capped).toBe(true)
    expect(useCartStore.getState().items[0].quantity).toBe(cap)

    const blocked = useCartStore.getState().addItem(product, { quantity: 1 })
    expect(blocked).toMatchObject({ ok: false, reason: 'max' })
  })

  it('rejects sold-out and missing products', () => {
    expect(useCartStore.getState().addItem(soldOut).ok).toBe(false)
    expect(useCartStore.getState().addItem(null)).toMatchObject({ ok: false, reason: 'missing' })
    expect(useCartStore.getState().items).toHaveLength(0)
  })

  it('updates, clamps and removes quantities', () => {
    const { key } = useCartStore.getState().addItem(tee, { quantity: 2 })
    expect(useCartStore.getState().updateQuantity(key, 4)).toBe(4)
    expect(useCartStore.getState().updateQuantity(key, 0)).toBe(1)
    expect(useCartStore.getState().updateQuantity(key, 999)).toBe(
      Math.min(MAX_LINE_QUANTITY, tee.stock)
    )
    expect(useCartStore.getState().updateQuantity('missing', 3)).toBe(0)

    useCartStore.getState().removeItem(key)
    expect(useCartStore.getState().items).toHaveLength(0)
  })

  it('applies valid coupons and rejects invalid ones', () => {
    useCartStore.getState().addItem(tee, { quantity: 1 })
    const invalid = useCartStore.getState().applyCoupon('SAVE20')
    expect(invalid.valid).toBe(false)
    expect(useCartStore.getState().couponCode).toBe('')

    const valid = useCartStore.getState().applyCoupon('welcome10')
    expect(valid.valid).toBe(true)
    expect(useCartStore.getState().couponCode).toBe('WELCOME10')

    const lines = buildCartLines(useCartStore.getState().items)
    const totals = calculateCartTotals({
      items: lines,
      couponCode: useCartStore.getState().couponCode,
    })
    expect(totals.discount).toBeCloseTo(tee.price * 0.1)

    useCartStore.getState().removeCoupon()
    expect(useCartStore.getState().couponCode).toBe('')
  })

  it('clears items and coupon together', () => {
    useCartStore.getState().addItem(headphones)
    useCartStore.getState().applyCoupon('WELCOME10')
    useCartStore.getState().clearCart()
    expect(useCartStore.getState().items).toEqual([])
    expect(useCartStore.getState().couponCode).toBe('')
  })

  it('expands persisted rows with product data and drops stale or sold-out rows', () => {
    const lines = buildCartLines([
      { key: 'ok', productId: headphones.id, quantity: 2, color: 'Midnight', size: 'One size' },
      { key: 'gone', productId: 9999, quantity: 1 },
      { key: 'sold', productId: soldOut.id, quantity: 1 },
    ])
    expect(lines).toHaveLength(1)
    expect(lines[0]).toMatchObject({
      name: headphones.name,
      price: headphones.price,
      lineTotal: headphones.price * 2,
      maxQuantity: Math.min(MAX_LINE_QUANTITY, headphones.stock),
    })
  })
})

describe('wishlist, recent, theme, auth and order stores', () => {
  it('toggles wishlist ids and clears them', () => {
    expect(useWishlistStore.getState().toggle(1)).toBe(true)
    expect(useWishlistStore.getState().toggle(2)).toBe(true)
    expect(useWishlistStore.getState().ids).toEqual([2, 1])
    expect(useWishlistStore.getState().toggle(1)).toBe(false)
    expect(useWishlistStore.getState().ids).toEqual([2])
    useWishlistStore.getState().remove(2)
    expect(useWishlistStore.getState().ids).toEqual([])
    useWishlistStore.getState().toggle(3)
    useWishlistStore.getState().clear()
    expect(useWishlistStore.getState().ids).toEqual([])
  })

  it('keeps recently viewed products unique and limited', () => {
    for (let id = 1; id <= RECENTLY_VIEWED_LIMIT + 3; id += 1) {
      useRecentStore.getState().addRecent(id)
    }
    expect(useRecentStore.getState().ids).toHaveLength(RECENTLY_VIEWED_LIMIT)
    expect(useRecentStore.getState().ids[0]).toBe(RECENTLY_VIEWED_LIMIT + 3)

    useRecentStore.getState().addRecent(4)
    expect(useRecentStore.getState().ids[0]).toBe(4)
    expect(useRecentStore.getState().ids.filter((id) => id === 4)).toHaveLength(1)

    useRecentStore.getState().clearRecent()
    expect(useRecentStore.getState().ids).toEqual([])
  })

  it('toggles and normalises the theme', () => {
    useThemeStore.getState().setTheme('dark')
    expect(useThemeStore.getState().theme).toBe('dark')
    useThemeStore.getState().toggleTheme()
    expect(useThemeStore.getState().theme).toBe('light')
    useThemeStore.getState().setTheme('anything')
    expect(useThemeStore.getState().theme).toBe('dark')
  })

  it('stores only demo profile fields, updates them and signs out', () => {
    const user = useAuthStore.getState().signIn({ email: 'Alex.Morgan@UrbanCart.example' })
    expect(user).toMatchObject({
      name: 'Alex Morgan',
      email: 'alex.morgan@urbancart.example',
      role: 'CUSTOMER',
      status: 'ACTIVE',
    })
    expect(Object.keys(user).sort()).toEqual(['email', 'joinedAt', 'name', 'role', 'status'])

    useAuthStore.getState().updateProfile({ name: 'Alex Morgan', email: 'ALEX@urbancart.example' })
    expect(useAuthStore.getState().user).toMatchObject({
      name: 'Alex Morgan',
      email: 'alex@urbancart.example',
    })

    useAuthStore.getState().signOut()
    expect(useAuthStore.getState().user).toBeNull()
  })

  it('prepends demo orders and persists only the order list', () => {
    useOrderStore.getState().placeOrder({ id: 'VY-1', totals: { total: 10 } })
    useOrderStore.getState().placeOrder({ id: 'VY-2', totals: { total: 20 } })
    expect(useOrderStore.getState().orders.map((order) => order.id)).toEqual(['VY-2', 'VY-1'])
  })
})

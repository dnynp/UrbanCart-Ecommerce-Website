import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import { validateCoupon } from '@/utils/coupons'
import { buildCartLines } from '@/utils/cart'
import { calculateCartTotals } from '@/utils/pricing'
import { MAX_LINE_QUANTITY } from '@/utils/constants'
import { DEMO_MODE } from '@/services/runtime'
import { fetchProduct } from '@/services/catalogService'
import { toast } from '@/context/toastStore'
import { mapCart } from '@/services/mappers'
import {
  addCartItem,
  applyCartCoupon,
  clearCartItems,
  fetchCart,
  removeCartCoupon,
  removeCartItem,
  updateCartItem,
} from '@/services/cartApi'

export function getLineKey({ productId, color = '', size = '' }) {
  return `${productId}::${color || 'default'}::${size || 'default'}`
}

export function variantIdOf(product, { color, size } = {}) {
  const variants = product?.variants || []
  const selectedColor = color || product?.colors?.[0]?.name || ''
  const selectedSize = size || product?.sizes?.[0]?.name || ''
  const match = variants.find(
    (variant) =>
      (!selectedColor || !variant.color || variant.color === selectedColor) &&
      (!selectedSize || !variant.size || variant.size === selectedSize)
  )
  return (match || variants[0])?.id
}

const demoState = {
  items: [],
  couponCode: '',
}

const apiState = {
  items: [],
  couponCode: '',
  couponMessage: null,
  totals: null,
  itemCount: 0,
  status: 'idle',
  error: null,
}

export const useCartStore = create(
  persist(
    (set, get) => ({
      ...(DEMO_MODE ? demoState : apiState),

      addItem(product, { quantity = 1, color, size } = {}) {
        if (!product) return { ok: false, reason: 'missing', message: 'Product not found.' }
        if (product.stock <= 0) {
          return {
            ok: false,
            reason: 'out-of-stock',
            message: `${product.name} is currently sold out.`,
          }
        }

        const selectedColor = color || product.colors?.[0]?.name || ''
        const selectedSize = size || product.sizes?.[0]?.name || ''

        if (!DEMO_MODE) {
          const requested = Math.max(1, Number(quantity) || 1)
          const key = getLineKey({ productId: product.id, color: selectedColor, size: selectedSize })
          // Optimistically update the badge, then reconcile with the server.
          set((state) => {
            const existing = state.items.find((item) => item.key === key)
            return {
              items: existing
                ? state.items.map((item) =>
                    item.key === key ? { ...item, quantity: item.quantity + requested } : item
                  )
                : [
                    ...state.items,
                    {
                      key,
                      variantId: variantIdOf(product, { color: selectedColor, size: selectedSize }),
                      productId: product.id,
                      slug: product.slug,
                      name: product.name,
                      brand: product.brand,
                      image: product.images?.[0] || '',
                      price: Number(product.price) || 0,
                      compareAtPrice: product.compareAtPrice ?? null,
                      color: selectedColor,
                      size: selectedSize,
                      quantity: requested,
                      maxQuantity: Math.min(MAX_LINE_QUANTITY, product.stock),
                      availableStock: product.stock,
                    },
                  ],
            }
          })

          ;(async () => {
            let variantId = variantIdOf(product, { color: selectedColor, size: selectedSize })
            // List/summary products carry no variants; resolve the default one.
            if (!variantId && product.slug) {
              const detail = await fetchProduct(product.slug)
              variantId = variantIdOf(detail, { color: selectedColor, size: selectedSize })
            }
            if (!variantId) throw new Error('This product is not available right now.')
            const dto = await addCartItem(variantId, requested)
            get().applyCart(dto)
          })().catch((error) => {
            get().loadCart()
            get().setError(error)
          })

          return {
            ok: true,
            key,
            quantity: requested,
            message: `${product.name} was added to your bag.`,
          }
        }

        const key = getLineKey({ productId: product.id, color: selectedColor, size: selectedSize })
        const cap = Math.min(MAX_LINE_QUANTITY, product.stock)
        const existing = get().items.find((item) => item.key === key)
        const requested = Math.max(1, Number(quantity) || 1)

        if (existing && existing.quantity >= cap) {
          return {
            ok: false,
            reason: 'max',
            key,
            message: `You can add up to ${cap} of ${product.name} per order.`,
          }
        }

        const nextQuantity = Math.min(cap, (existing?.quantity || 0) + requested)

        set((state) => ({
          items: existing
            ? state.items.map((item) =>
                item.key === key ? { ...item, quantity: nextQuantity } : item
              )
            : [
                ...state.items,
                {
                  key,
                  productId: product.id,
                  quantity: nextQuantity,
                  color: selectedColor,
                  size: selectedSize,
                },
              ],
        }))

        const capped = nextQuantity < (existing?.quantity || 0) + requested
        return {
          ok: true,
          key,
          quantity: nextQuantity,
          capped,
          message: capped
            ? `Added ${product.name} - limited to ${cap} per order.`
            : `${product.name} was added to your bag.`,
        }
      },

      updateQuantity(key, quantity) {
        const item = get().items.find((entry) => entry.key === key)
        if (!item) return 0

        if (!DEMO_MODE) {
          const next = Math.min(
            Math.max(1, Number(item.maxQuantity) || MAX_LINE_QUANTITY),
            Math.max(1, Number(quantity) || 1)
          )
          set((state) => ({
            items: state.items.map((entry) =>
              entry.key === key ? { ...entry, quantity: next } : entry
            ),
          }))
          updateCartItem(item.id, next)
            .then((dto) => get().applyCart(dto))
            .catch((error) => {
              get().loadCart()
              get().setError(error)
            })
          return next
        }

        const product = buildCartLines([item])[0]?.product
        if (!product) {
          set((state) => ({ items: state.items.filter((entry) => entry.key !== key) }))
          return 0
        }
        const cap = Math.min(MAX_LINE_QUANTITY, product.stock)
        const next = Math.min(cap, Math.max(1, Number(quantity) || 1))
        set((state) => ({
          items: state.items.map((entry) =>
            entry.key === key ? { ...entry, quantity: next } : entry
          ),
        }))
        return next
      },

      removeItem(key) {
        const item = get().items.find((entry) => entry.key === key)
        set((state) => ({ items: state.items.filter((entry) => entry.key !== key) }))
        if (!DEMO_MODE && item?.id) {
          removeCartItem(item.id)
            .then((dto) => get().applyCart(dto))
            .catch((error) => {
              get().loadCart()
              get().setError(error)
            })
        }
      },

      clearCart() {
        set(DEMO_MODE ? { items: [], couponCode: '' } : { items: [], couponCode: '', couponMessage: null, totals: null, itemCount: 0 })
        if (!DEMO_MODE) {
          clearCartItems()
            .then((dto) => get().applyCart(dto))
            .catch((error) => get().setError(error))
        }
      },

      applyCoupon(rawCode) {
        if (!DEMO_MODE) {
          const code = String(rawCode || '').trim().toUpperCase()
          if (!code) {
            return { valid: false, coupon: null, message: 'Enter a coupon code.' }
          }
          // Server validates against authoritative prices; always let it decide.
          applyCartCoupon(code)
            .then((dto) => {
              const cart = get().applyCart(dto)
              if (cart.couponMessage) {
                set({ error: cart.couponMessage })
              }
            })
            .catch((error) => set({ error: error.message }))
          return { valid: true, coupon: { code }, message: `${code} applied.` }
        }

        const { subtotal } = calculateCartTotals({ items: buildCartLines(get().items) })
        const result = validateCoupon(rawCode, subtotal)
        if (result.valid) set({ couponCode: result.coupon.code })
        return result
      },

      removeCoupon() {
        set({ couponCode: '' })
        if (!DEMO_MODE) {
          removeCartCoupon()
            .then((dto) => get().applyCart(dto))
            .catch((error) => get().setError(error))
        }
      },

      setCouponCode(couponCode) {
        set({
          couponCode: String(couponCode || '')
            .trim()
            .toUpperCase(),
        })
      },

      // --- API-mode helpers -------------------------------------------------
      setError(error) {
        if (error?.status === 401) {
          toast.info('Sign in to sync your bag', 'Your items stay in this browser until you sign in.')
          set({ status: 'ready' })
          return
        }
        set({ error: error?.message || String(error || 'Something went wrong.'), status: 'error' })
      },

      applyCart(dto) {
        const cart = mapCart(dto)
        set({
          items: cart.items,
          couponCode: cart.couponCode,
          couponMessage: cart.couponMessage,
          totals: cart.totals,
          itemCount: cart.itemCount ?? 0,
          status: 'ready',
          error: null,
        })
        return cart
      },

      async loadCart() {
        if (DEMO_MODE) return get().items
        try {
          const dto = await fetchCart()
          get().applyCart(dto)
          return get().items
        } catch (error) {
          // A 401 is handled by the session layer; an empty bag is a safe fallback.
          if (error?.status !== 401) get().setError(error)
          return get().items
        }
      },

      resetCart() {
        set(DEMO_MODE ? { items: [], couponCode: '' } : { ...apiState })
      },
    }),
    {
      name: 'urbancart-cart',
      storage: createJSONStorage(() => localStorage),
      version: 1,
      partialize: (state) =>
        DEMO_MODE
          ? { items: state.items, couponCode: state.couponCode }
          : { items: state.items, couponCode: state.couponCode },
    }
  )
)

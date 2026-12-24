import { apiRequest } from './http'

export async function fetchCart() {
  return apiRequest('/cart')
}

export async function addCartItem(variantId, quantity = 1) {
  return apiRequest('/cart/items', {
    method: 'POST',
    body: { variantId, quantity },
  })
}

export async function updateCartItem(itemId, quantity) {
  return apiRequest(`/cart/items/${encodeURIComponent(itemId)}`, {
    method: 'PATCH',
    body: { quantity },
  })
}

export async function removeCartItem(itemId) {
  return apiRequest(`/cart/items/${encodeURIComponent(itemId)}`, { method: 'DELETE' })
}

export async function clearCartItems() {
  return apiRequest('/cart', { method: 'DELETE' })
}

export async function applyCartCoupon(code) {
  return apiRequest('/cart/coupon', {
    method: 'POST',
    body: { code: code.trim().toUpperCase() },
  })
}

export async function removeCartCoupon() {
  return apiRequest('/cart/coupon', { method: 'DELETE' })
}

export async function mergeCartItems(items) {
  return apiRequest('/cart/merge', {
    method: 'POST',
    body: { items: items.map(({ variantId, quantity }) => ({ variantId, quantity })) },
  })
}

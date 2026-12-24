import { apiRequest } from './http'

export async function fetchWishlist() {
  return apiRequest('/wishlist')
}

export async function addWishlistProduct(productId) {
  return apiRequest('/wishlist', {
    method: 'POST',
    body: { productId },
  })
}

export async function removeWishlistProduct(productId) {
  return apiRequest(`/wishlist/${encodeURIComponent(productId)}`, { method: 'DELETE' })
}

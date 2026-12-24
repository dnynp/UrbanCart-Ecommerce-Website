import { apiRequest, apiRequestWithMeta } from './http'
import { mapProductDetail, mapProductSummary, mapReview } from './mappers'

/** Public catalogue endpoints. Reads are anonymous, and prices are display-only data. */

export async function fetchAllProducts() {
  const all = []
  let page = 0
  let totalPages
  do {
    const { data, meta } = await apiRequestWithMeta(`/products?size=60&page=${page}`, {
      auth: false,
    })
    if (Array.isArray(data)) all.push(...data.map(mapProductSummary))
    totalPages = Number(meta?.totalPages) || 1
    page += 1
  } while (page < totalPages && page < 20)
  return all
}

export async function fetchProduct(slug) {
  const dto = await apiRequest(`/products/${encodeURIComponent(slug)}`, { auth: false })
  return mapProductDetail(dto)
}

export async function fetchProductReviews(productId) {
  const { data } = await apiRequestWithMeta(
    `/products/${encodeURIComponent(productId)}/reviews?page=0&size=50`,
    { auth: false }
  )
  return (Array.isArray(data) ? data : []).map(mapReview)
}

export async function fetchCategories() {
  return apiRequest('/categories', { auth: false })
}

export async function fetchBrands() {
  return apiRequest('/brands', { auth: false })
}

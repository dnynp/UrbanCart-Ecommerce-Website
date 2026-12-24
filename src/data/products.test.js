import { describe, expect, it } from 'vitest'
import {
  brands,
  categoriesList,
  getCategoryCounts,
  getFeaturedProducts,
  getNewArrivals,
  getProductById,
  getProductBySlug,
  getTrendingProducts,
  products,
} from './products'
import { SORT_OPTIONS } from '@/utils/productFilters'

describe('product catalogue', () => {
  it('contains at least 24 realistic products with unique ids and slugs', () => {
    expect(products.length).toBeGreaterThanOrEqual(24)
    expect(new Set(products.map((product) => product.id)).size).toBe(products.length)
    expect(new Set(products.map((product) => product.slug)).size).toBe(products.length)
  })

  it('has complete, well-formed product data', () => {
    products.forEach((product) => {
      expect(product.name.length).toBeGreaterThan(2)
      expect(product.brand.length).toBeGreaterThan(1)
      expect(categoriesList).toContain(product.category)
      expect(product.price).toBeGreaterThan(0)
      if (product.compareAtPrice) expect(product.compareAtPrice).toBeGreaterThan(product.price)
      expect(product.images.length).toBeGreaterThanOrEqual(1)
      product.images.forEach((image) => expect(image).toMatch(/^\/products\/.+\.jpg$/))
      expect(product.stock).toBeGreaterThanOrEqual(0)
      expect(product.rating).toBeGreaterThanOrEqual(0)
      expect(product.rating).toBeLessThanOrEqual(5)
      expect(product.features.length).toBeGreaterThanOrEqual(3)
      expect(Object.keys(product.specs).length).toBeGreaterThanOrEqual(3)
      expect(product.reviews.length).toBeGreaterThanOrEqual(2)
      expect(Array.isArray(product.colors)).toBe(true)
      expect(Array.isArray(product.sizes)).toBe(true)
      expect(product.createdAt).toMatch(/^\d{4}-\d{2}-\d{2}$/)
    })
  })

  it('keeps the sold-out demo product out of stock and others purchasable', () => {
    expect(products.some((product) => product.stock === 0)).toBe(true)
    expect(products.filter((product) => product.stock > 0).length).toBeGreaterThanOrEqual(24)
  })

  it('exposes category counts that add up to the catalogue', () => {
    const counts = getCategoryCounts()
    const total = Object.values(counts).reduce((sum, count) => sum + count, 0)
    expect(total).toBe(products.length)
    expect(categoriesList).toHaveLength(6)
  })

  it('looks up products by id and slug', () => {
    expect(getProductById('1')?.id).toBe(1)
    expect(getProductById(9999)).toBeUndefined()
    expect(getProductBySlug('halcyon-pro-headphones')?.name).toBe('Halcyon Pro Headphones')
    expect(getProductBySlug('missing')).toBeUndefined()
  })

  it('builds featured, trending and new arrival lists without duplicates', () => {
    const featured = getFeaturedProducts(4)
    expect(featured).toHaveLength(4)
    expect(new Set(featured.map((product) => product.id)).size).toBe(4)

    const trending = getTrendingProducts(4)
    for (let index = 1; index < trending.length; index += 1) {
      expect(trending[index - 1].reviewCount).toBeGreaterThanOrEqual(trending[index].reviewCount)
    }

    const arrivals = getNewArrivals(4)
    for (let index = 1; index < arrivals.length; index += 1) {
      expect(new Date(arrivals[index - 1].createdAt) >= new Date(arrivals[index].createdAt)).toBe(
        true
      )
    }
  })

  it('ships every sort option consumed by the shop toolbar', () => {
    expect(SORT_OPTIONS.map((option) => option.value)).toEqual([
      'featured',
      'newest',
      'price-asc',
      'price-desc',
      'rating',
      'name',
    ])
    expect(brands.length).toBeGreaterThan(3)
  })
})

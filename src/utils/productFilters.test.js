import { describe, expect, it } from 'vitest'
import { products } from '@/data/products'
import {
  DEFAULT_FILTERS,
  filterAndSortProducts,
  getPageNumbers,
  paginateProducts,
} from './productFilters'

describe('filterAndSortProducts', () => {
  it('returns every product by default', () => {
    expect(filterAndSortProducts(products, DEFAULT_FILTERS)).toHaveLength(products.length)
  })

  it('searches name, brand and category', () => {
    const headphones = filterAndSortProducts(products, { search: 'headphones' })
    expect(headphones.some((product) => product.slug === 'halcyon-pro-headphones')).toBe(true)

    const audio = filterAndSortProducts(products, { search: 'audio' })
    expect(audio.length).toBeGreaterThan(0)
    expect(audio.every((product) => product.category === 'Audio')).toBe(true)
  })

  it('filters by category, brand, price, rating and stock together', () => {
    const result = filterAndSortProducts(products, {
      categories: ['Audio', 'Workspace'],
      brands: ['Aural'],
      maxPrice: 20000,
      minRating: 4.5,
      inStockOnly: true,
    })
    expect(result.length).toBeGreaterThan(0)
    result.forEach((product) => {
      expect(['Audio', 'Workspace']).toContain(product.category)
      expect(product.brand).toBe('Aural')
      expect(product.price).toBeLessThanOrEqual(20000)
      expect(product.rating).toBeGreaterThanOrEqual(4.5)
      expect(product.stock).toBeGreaterThan(0)
    })
  })

  it('excludes sold-out products when inStockOnly is set', () => {
    const soldOut = products.filter((product) => product.stock <= 0)
    expect(soldOut.length).toBeGreaterThan(0)
    const result = filterAndSortProducts(products, { inStockOnly: true })
    expect(result).toHaveLength(products.length - soldOut.length)
  })

  it('sorts without mutating the source array', () => {
    const source = [...products]
    const snapshot = source.map((product) => product.id)

    const ascending = filterAndSortProducts(source, { sort: 'price-asc' })
    for (let index = 1; index < ascending.length; index += 1) {
      expect(ascending[index].price).toBeGreaterThanOrEqual(ascending[index - 1].price)
    }

    const descending = filterAndSortProducts(source, { sort: 'price-desc' })
    expect(descending[0].price).toBeGreaterThanOrEqual(descending[descending.length - 1].price)

    const byName = filterAndSortProducts(source, { sort: 'name' })
    const names = byName.map((product) => product.name)
    expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b)))

    expect(source.map((product) => product.id)).toEqual(snapshot)
  })

  it('sorts newest first', () => {
    const newest = filterAndSortProducts(products, { sort: 'newest' })
    for (let index = 1; index < newest.length; index += 1) {
      expect(new Date(newest[index - 1].createdAt) >= new Date(newest[index].createdAt)).toBe(true)
    }
  })
})

describe('paginateProducts', () => {
  it('splits items into pages with 1-based metadata', () => {
    const page = paginateProducts([1, 2, 3, 4, 5, 6, 7], 2, 3)
    expect(page).toMatchObject({
      items: [4, 5, 6],
      page: 2,
      totalPages: 3,
      total: 7,
      start: 4,
      end: 6,
    })
  })

  it('clamps out-of-range pages and handles empty lists', () => {
    expect(paginateProducts([1, 2, 3], 99, 2)).toMatchObject({ page: 2, items: [3] })
    expect(paginateProducts([1, 2, 3], -4, 2)).toMatchObject({ page: 1, items: [1, 2] })
    expect(paginateProducts([], 1, 9)).toMatchObject({
      items: [],
      page: 1,
      totalPages: 1,
      total: 0,
      start: 0,
      end: 0,
    })
  })
})

describe('getPageNumbers', () => {
  it('lists every page when there are five or fewer', () => {
    expect(getPageNumbers(1, 4)).toEqual([1, 2, 3, 4])
  })

  it('uses ellipses around distant page groups', () => {
    expect(getPageNumbers(1, 10)).toEqual([1, 2, 'ellipsis', 10])
    expect(getPageNumbers(5, 10)).toEqual([1, 'ellipsis', 4, 5, 6, 'ellipsis', 10])
    expect(getPageNumbers(10, 10)).toEqual([1, 'ellipsis', 9, 10])
  })
})

import { useMemo } from 'react'
import { useCatalogStore } from '@/context/catalogStore'

/**
 * Read the catalogue from the shared store and derive the same selectors the
 * demo data module exposed, so pages work identically in demo and API mode.
 */
export function useCatalog() {
  const products = useCatalogStore((state) => state.products)
  const categories = useCatalogStore((state) => state.categories)
  const brands = useCatalogStore((state) => state.brands)
  const status = useCatalogStore((state) => state.status)
  const error = useCatalogStore((state) => state.error)
  const retry = useCatalogStore((state) => state.retry)
  const usingFallback = useCatalogStore((state) => state.usingFallback)

  return useMemo(() => {
    const categoriesList = categories.map((category) => category.name)
    const counts = categories.reduce((accumulator, category) => {
      accumulator[category.name] =
        category.productCount ??
        products.filter((product) => product.category === category.name).length
      return accumulator
    }, {})

    const byRating = [...products].sort(
      (a, b) => b.rating * 1000 + b.reviewCount - (a.rating * 1000 + a.reviewCount)
    )

    return {
      products,
      categories,
      brands,
      categoriesList,
      counts,
      status,
      error,
      retry,
      usingFallback,
      loading: status === 'loading' || status === 'idle',
      getProductById: (id) => products.find((item) => String(item.id) === String(id)),
      getProductBySlug: (slug) => products.find((item) => item.slug === slug),
      getProductsByCategory: (category) =>
        products.filter((item) => item.category === category),
      getFeaturedProducts: (limit = 4) =>
        products.filter((item) => item.featured).length >= Math.min(limit, products.length)
          ? products.filter((item) => item.featured).slice(0, limit)
          : byRating.slice(0, limit),
      getBestsellers: (limit = 4) =>
        products.filter((item) => item.badge === 'bestseller').slice(0, limit),
      getNewArrivals: (limit = 4) =>
        products.filter((item) => item.newArrival).slice(0, limit).length > 0
          ? products.filter((item) => item.newArrival).slice(0, limit)
          : [...products]
              .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
              .slice(0, limit),
      getTrendingProducts: (limit = 4) =>
        [...products].sort((a, b) => b.reviewCount - a.reviewCount).slice(0, limit),
    }
  }, [products, categories, brands, status, error, retry, usingFallback])
}

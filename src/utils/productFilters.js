export const SORT_OPTIONS = [
  { value: 'featured', label: 'Featured' },
  { value: 'newest', label: 'Newest first' },
  { value: 'price-asc', label: 'Price: low to high' },
  { value: 'price-desc', label: 'Price: high to low' },
  { value: 'rating', label: 'Top rated' },
  { value: 'name', label: 'Name: A–Z' },
]

export const DEFAULT_FILTERS = {
  search: '',
  categories: [],
  brands: [],
  maxPrice: 20000,
  minRating: 0,
  inStockOnly: false,
  sort: 'featured',
}

function searchableText(product) {
  return [product.name, product.brand, product.category, product.tagline, product.description]
    .join(' ')
    .toLowerCase()
}

function featuredScore(product) {
  return product.rating * 1000 + Math.log10(product.reviewCount + 1) * 100
}

export function filterAndSortProducts(items, filters = {}) {
  const {
    search = '',
    categories = [],
    brands = [],
    maxPrice = Infinity,
    minRating = 0,
    inStockOnly = false,
    sort = 'featured',
  } = filters

  const query = search.trim().toLowerCase()

  const filtered = items.filter((product) => {
    if (query && !searchableText(product).includes(query)) return false
    if (categories.length && !categories.includes(product.category)) return false
    if (brands.length && !brands.includes(product.brand)) return false
    if (Number.isFinite(Number(maxPrice)) && product.price > Number(maxPrice)) return false
    if (minRating && product.rating < Number(minRating)) return false
    if (inStockOnly && product.stock <= 0) return false
    return true
  })

  const sorted = [...filtered]
  switch (sort) {
    case 'price-asc':
      sorted.sort((a, b) => a.price - b.price)
      break
    case 'price-desc':
      sorted.sort((a, b) => b.price - a.price)
      break
    case 'rating':
      sorted.sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount)
      break
    case 'newest':
      sorted.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      break
    case 'name':
      sorted.sort((a, b) => a.name.localeCompare(b.name))
      break
    case 'featured':
    default:
      sorted.sort((a, b) => featuredScore(b) - featuredScore(a))
  }

  return sorted
}

export function paginateProducts(items, page = 1, perPage = 9) {
  const total = items.length
  const totalPages = Math.max(1, Math.ceil(total / perPage))
  const safePage = Math.min(Math.max(1, Number(page) || 1), totalPages)
  const startIndex = (safePage - 1) * perPage
  const pageItems = items.slice(startIndex, startIndex + perPage)

  return {
    items: pageItems,
    page: safePage,
    totalPages,
    total,
    perPage,
    start: total === 0 ? 0 : startIndex + 1,
    end: total === 0 ? 0 : startIndex + pageItems.length,
  }
}

export function getPageNumbers(current, total) {
  if (total <= 5) return Array.from({ length: total }, (_, index) => index + 1)
  const pages = new Set([1, total, current - 1, current, current + 1])
  const sorted = [...pages].filter((page) => page >= 1 && page <= total).sort((a, b) => a - b)
  const result = []
  sorted.forEach((page, index) => {
    if (index > 0 && page - sorted[index - 1] > 1) result.push('ellipsis')
    result.push(page)
  })
  return result
}

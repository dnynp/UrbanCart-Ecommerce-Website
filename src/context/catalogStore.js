import { create } from 'zustand'
import { DEMO_MODE } from '@/services/runtime'
import {
  brands as demoBrands,
  categories as demoCategories,
  products as demoProducts,
} from '@/data/products'
import {
  fetchAllProducts,
  fetchBrands,
  fetchCategories,
} from '@/services/catalogService'

const demoMetaByName = new Map(demoCategories.map((category) => [category.name, category]))

function normalizeCategories(dtos = []) {
  return dtos.map((dto) => {
    const fallback = demoMetaByName.get(dto.name)
    return {
      id: dto.id,
      name: dto.name,
      // The storefront continues to use the category name as the URL slug.
      slug: dto.name,
      description: dto.description || fallback?.description || '',
      image: dto.imageUrl || fallback?.image || '',
      productCount: Number(dto.productCount) || 0,
    }
  })
}

const initialState = DEMO_MODE
  ? {
      products: demoProducts,
      categories: demoCategories,
      brands: demoBrands,
      status: 'ready',
      error: null,
      loaded: true,
      usingFallback: false,
    }
  : {
      products: [],
      categories: [],
      brands: [],
      status: 'idle',
      error: null,
      loaded: false,
      usingFallback: false,
    }

let inFlight = null

/**
 * The catalogue's single source of truth. API mode loads the public catalogue
 * once and keeps search and filters working with server data. Demo mode starts
 * with bundled data so the offline experience and tests work right away.
 */
export const useCatalogStore = create((set, get) => ({
  ...initialState,

  async load({ force = false } = {}) {
    if (get().status === 'ready' && !force) return get().products
    if (inFlight && !force) return inFlight

    if (DEMO_MODE) {
      set({
        products: demoProducts,
        categories: demoCategories,
        brands: demoBrands,
        status: 'ready',
        error: null,
        loaded: true,
        usingFallback: false,
      })
      return demoProducts
    }

    set({ status: 'loading', error: null })
    inFlight = (async () => {
      try {
        const [products, categoryDtos, brandDtos] = await Promise.all([
          fetchAllProducts(),
          fetchCategories(),
          fetchBrands(),
        ])
        const categories = normalizeCategories(categoryDtos)
        const brands = brandDtos.map((brand) => brand.name).sort((a, b) => a.localeCompare(b))
        set({
          products,
          categories,
          brands,
          status: 'ready',
          error: null,
          loaded: true,
          usingFallback: false,
        })
        return products
      } catch (error) {
        // If the API is unavailable, keep the shop usable with bundled products
        // and show a non-blocking message with a retry option.
        set({
          products: demoProducts,
          categories: demoCategories,
          brands: demoBrands,
          status: 'ready',
          error: error?.message || 'The collection could not be loaded. Please try again.',
          loaded: true,
          usingFallback: true,
        })
        return demoProducts
      } finally {
        inFlight = null
      }
    })()
    return inFlight
  },

  retry() {
    return get().load({ force: true })
  },
}))

export function selectProductById(id) {
  return useCatalogStore
    .getState()
    .products.find((product) => String(product.id) === String(id))
}

export function selectProductBySlug(slug) {
  return useCatalogStore.getState().products.find((product) => product.slug === slug)
}

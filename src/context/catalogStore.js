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
      // The storefront keeps using the category name as its URL slug.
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
 * Single source of truth for the catalogue. In API mode it loads the complete
 * public catalogue once and keeps the client-side search/filter experience
 * working on authoritative server data. In demo mode it is pre-populated
 * synchronously so the offline test suites stay unchanged.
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
        // Keep the storefront usable when the API is unreachable: show the
        // bundled demo collection and surface a non-blocking notice with retry.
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

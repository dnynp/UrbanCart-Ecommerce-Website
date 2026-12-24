import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import { DEMO_MODE } from '@/services/runtime'
import { mapWishlist } from '@/services/mappers'
import { toast } from '@/context/toastStore'
import {
  addWishlistProduct,
  fetchWishlist,
  removeWishlistProduct,
} from '@/services/wishlistApi'

export const useWishlistStore = create(
  persist(
    (set, get) => ({
      ids: [],
      items: [],
      status: DEMO_MODE ? 'ready' : 'idle',
      error: null,

      toggle(id) {
        const exists = get().ids.includes(id)
        set((state) => ({
          ids: exists ? state.ids.filter((entry) => entry !== id) : [id, ...state.ids],
        }))
        if (!DEMO_MODE) {
          const request = exists ? removeWishlistProduct(id) : addWishlistProduct(id)
          request
            .then((dto) => get().applyWishlist(dto))
            .catch((error) => {
              // Put the item back if the optimistic update fails.
              set((state) => ({
                ids: exists
                  ? [id, ...state.ids.filter((entry) => entry !== id)]
                  : state.ids.filter((entry) => entry !== id),
                error: error?.message || 'Wishlist could not be updated.',
              }))
              if (error?.status === 401) {
                toast.info('Sign in to save favourites', 'Saved items stay in this browser until you sign in.')
              }
            })
        }
        return !exists
      },

      remove(id) {
        set((state) => ({ ids: state.ids.filter((entry) => entry !== id) }))
        if (!DEMO_MODE) {
          removeWishlistProduct(id)
            .then((dto) => get().applyWishlist(dto))
            .catch((error) => set({ error: error?.message || 'Wishlist could not be updated.' }))
        }
      },

      clear() {
        const ids = get().ids
        set({ ids: [], items: [] })
        if (!DEMO_MODE) {
          ids.forEach((id) => {
            removeWishlistProduct(id).catch(() => {})
          })
        }
      },

      applyWishlist(dto) {
        const wishlist = mapWishlist(dto)
        set({ ids: wishlist.ids, items: wishlist.items, status: 'ready', error: null })
        return wishlist
      },

      async loadWishlist() {
        if (DEMO_MODE) return get().ids
        set({ status: 'loading' })
        try {
          const dto = await fetchWishlist()
          get().applyWishlist(dto)
          return get().ids
        } catch (error) {
          if (error?.status !== 401) {
            set({ status: 'error', error: error?.message || 'Wishlist could not be loaded.' })
          }
          return get().ids
        }
      },

      resetWishlist() {
        set({ ids: [], items: [], status: DEMO_MODE ? 'ready' : 'idle', error: null })
      },
    }),
    {
      name: 'urbancart-wishlist',
      storage: createJSONStorage(() => localStorage),
      version: 1,
      partialize: (state) => ({ ids: state.ids }),
    }
  )
)

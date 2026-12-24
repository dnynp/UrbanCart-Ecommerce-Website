import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import { RECENTLY_VIEWED_LIMIT } from '@/utils/constants'

export const useRecentStore = create(
  persist(
    (set) => ({
      ids: [],

      addRecent(id) {
        set((state) => ({
          ids: [id, ...state.ids.filter((entry) => entry !== id)].slice(0, RECENTLY_VIEWED_LIMIT),
        }))
      },

      clearRecent() {
        set({ ids: [] })
      },
    }),
    {
      name: 'urbancart-recent',
      storage: createJSONStorage(() => localStorage),
      version: 1,
      partialize: (state) => ({ ids: state.ids }),
    }
  )
)

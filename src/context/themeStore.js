import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'

export const useThemeStore = create(
  persist(
    (set, get) => ({
      theme: 'dark',

      setTheme(theme) {
        set({ theme: theme === 'light' ? 'light' : 'dark' })
      },

      toggleTheme() {
        set({ theme: get().theme === 'dark' ? 'light' : 'dark' })
      },
    }),
    {
      name: 'urbancart-theme',
      storage: createJSONStorage(() => localStorage),
      version: 1,
      partialize: (state) => ({ theme: state.theme }),
    }
  )
)

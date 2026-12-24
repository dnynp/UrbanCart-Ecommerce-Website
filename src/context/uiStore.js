import { create } from 'zustand'

export const useUiStore = create((set) => ({
  cartOpen: false,
  searchOpen: false,
  mobileNavOpen: false,

  openCart: () => set({ cartOpen: true, searchOpen: false, mobileNavOpen: false }),
  closeCart: () => set({ cartOpen: false }),
  openSearch: () => set({ searchOpen: true, cartOpen: false, mobileNavOpen: false }),
  closeSearch: () => set({ searchOpen: false }),
  openMobileNav: () => set({ mobileNavOpen: true, cartOpen: false, searchOpen: false }),
  closeMobileNav: () => set({ mobileNavOpen: false }),
  closeAll: () => set({ cartOpen: false, searchOpen: false, mobileNavOpen: false }),
}))

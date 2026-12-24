import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import { DEMO_MODE } from '@/services/runtime'
import { refreshAccount } from '@/services/authApi'
import { signOutAccount } from '@/services/authService'
import { mapUser } from '@/services/mappers'
import {
  clearSessionTokens,
  getRefreshToken,
  setSessionTokens,
} from '@/services/session'
import { useCartStore } from './cartStore'
import { useWishlistStore } from './wishlistStore'
import { useOrderStore } from './orderStore'
import { mergeCartItems } from '@/services/cartApi'

let initPromise = null

function demoUser({ name, email, role = 'CUSTOMER' }) {
  const rawEmail = String(email || '')
  const normalizedEmail = rawEmail.toLowerCase()
  // The documented demo administrator keeps its role even if a caller only
  // passes the email (matching the sign-in service behaviour).
  const resolvedRole = role === 'ADMIN' || normalizedEmail === 'admin@urbancart.test' ? 'ADMIN' : 'CUSTOMER'
  const derivedName = rawEmail.split('@')[0].replace(/[._-]+/g, ' ').trim()
  return {
    name: name || derivedName,
    email: normalizedEmail,
    role: resolvedRole,
    status: 'ACTIVE',
    joinedAt: new Date().toISOString(),
  }
}

async function loadAccountData() {
  await Promise.allSettled([
    useCartStore.getState().loadCart(),
    useWishlistStore.getState().loadWishlist(),
    useOrderStore.getState().loadOrders(),
  ])
}

/** Push any anonymous browser bag into the signed-in account before loading it. */
async function mergeAnonymousCart() {
  const anonymous = useCartStore
    .getState()
    .items.filter((item) => item.variantId && item.quantity > 0)
  if (anonymous.length === 0) return
  try {
    await mergeCartItems(anonymous)
  } catch {
    // A failed merge must not block sign-in; the server bag is loaded next.
  }
}

function clearAccountData() {
  useCartStore.getState().resetCart()
  useWishlistStore.getState().resetWishlist()
  useOrderStore.getState().resetOrders()
}

export const useAuthStore = create(
  persist(
    (set, get) => ({
      user: null,
      ready: DEMO_MODE,

      /** Demo-only local sign in (kept synchronous for the offline store tests). */
      signIn({ name, email, role }) {
        const user = demoUser({ name, email, role })
        set({ user })
        return user
      },

      /** Store a real API session and hydrate the account's bag, wishlist and orders. */
      async authenticate({ user, session }) {
        if (session) setSessionTokens(session)
        set({ user, ready: true })
        await mergeAnonymousCart()
        await loadAccountData()
        return user
      },

      /** Restore a persisted refresh token on app start in API mode. */
      async initialize() {
        if (DEMO_MODE) {
          if (!get().ready) set({ ready: true })
          return get().user
        }
        if (get().ready) return get().user
        if (initPromise) return initPromise
        initPromise = (async () => {
          const refreshToken = getRefreshToken()
          if (!refreshToken) {
            set({ user: null, ready: true })
            return null
          }
          try {
            const data = await refreshAccount(refreshToken)
            setSessionTokens(data)
            const user = mapUser(data.user)
            set({ user, ready: true })
            await loadAccountData()
            return user
          } catch {
            clearSessionTokens()
            set({ user: null, ready: true })
            return null
          } finally {
            initPromise = null
          }
        })()
        return initPromise
      },

      setUser(user) {
        set({ user })
      },

      updateProfile({ name, email }) {
        set((state) => ({
          user: state.user ? { ...state.user, name, email: email.toLowerCase() } : state.user,
        }))
      },

      /** Replace the display user after a server profile update. */
      applyServerUser(user) {
        set({ user })
      },

      signOut() {
        if (!DEMO_MODE) {
          // Capture the refresh token before clearing local session storage.
          const pending = signOutAccount()
          clearSessionTokens()
          clearAccountData()
          set({ user: null, ready: true })
          pending.catch(() => {})
          return
        }
        set({ user: null })
      },

      handleSessionExpired() {
        clearSessionTokens()
        clearAccountData()
        set({ user: null, ready: true })
      },
    }),
    {
      name: 'urbancart-auth',
      storage: createJSONStorage(() => localStorage),
      version: 1,
      partialize: (state) => (DEMO_MODE ? { user: state.user } : {}),
      merge: (persisted, current) =>
        DEMO_MODE && persisted?.user ? { ...current, user: persisted.user } : current,
    }
  )
)

import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import { DEMO_MODE } from '@/services/runtime'
import { mapOrder, mapOrderSummary } from '@/services/mappers'
import { fetchOrder, fetchOrders } from '@/services/orderApi'

export const useOrderStore = create(
  persist(
    (set, get) => ({
      orders: [],
      status: DEMO_MODE ? 'ready' : 'idle',
      error: null,

      placeOrder(order) {
        set((state) => ({
          orders: [order, ...state.orders.filter((entry) => entry.id !== order.id)],
        }))
        return order
      },

      upsertOrder(order) {
        set((state) => ({
          orders: [order, ...state.orders.filter((entry) => entry.id !== order.id)],
        }))
        return order
      },

      async loadOrders() {
        if (DEMO_MODE) return get().orders
        set({ status: 'loading' })
        try {
          const { data } = await fetchOrders()
          const summaries = (Array.isArray(data) ? data : []).map(mapOrderSummary)
          // Keep any full order records already in memory (e.g. just placed).
          const fullById = new Map(get().orders.filter((order) => !order.summary).map((order) => [order.id, order]))
          set({
            orders: summaries.map((summary) => fullById.get(summary.id) || summary),
            status: 'ready',
            error: null,
          })
          return get().orders
        } catch (error) {
          if (error?.status !== 401) {
            set({ status: 'error', error: error?.message || 'Orders could not be loaded.' })
          }
          return get().orders
        }
      },

      async loadOrder(orderId) {
        const existing = get().orders.find((order) => order.id === orderId)
        if (existing && !existing.summary) return existing
        if (DEMO_MODE) return existing
        try {
          const order = mapOrder(await fetchOrder(orderId))
          get().upsertOrder(order)
          return order
        } catch {
          return existing || null
        }
      },

      resetOrders() {
        set({ orders: [], status: DEMO_MODE ? 'ready' : 'idle', error: null })
      },
    }),
    {
      name: 'urbancart-orders',
      storage: createJSONStorage(() => localStorage),
      version: 1,
      partialize: (state) => ({ orders: state.orders }),
    }
  )
)

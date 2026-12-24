import { create } from 'zustand'

let nextId = 0
const timers = new Map()

export const useToastStore = create((set, get) => ({
  toasts: [],

  push({ type = 'success', title, description = '', duration = 3800 }) {
    nextId += 1
    const id = `toast-${nextId}`
    set((state) => ({ toasts: [...state.toasts.slice(-3), { id, type, title, description }] }))
    if (duration > 0) {
      const timer = setTimeout(() => get().dismiss(id), duration)
      timers.set(id, timer)
    }
    return id
  },

  dismiss(id) {
    const timer = timers.get(id)
    if (timer) {
      clearTimeout(timer)
      timers.delete(id)
    }
    set((state) => ({ toasts: state.toasts.filter((toast) => toast.id !== id) }))
  },
}))

/** A small helper for showing toasts from events and stores. */
export const toast = {
  success: (title, description) =>
    useToastStore.getState().push({ type: 'success', title, description }),
  error: (title, description) =>
    useToastStore.getState().push({ type: 'error', title, description }),
  info: (title, description) => useToastStore.getState().push({ type: 'info', title, description }),
}

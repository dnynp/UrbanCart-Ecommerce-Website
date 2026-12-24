export const wait = (ms = 600) => new Promise((resolve) => setTimeout(resolve, ms))

/** Test hook for a simulated network failure: addresses ending in @fail.test reject. */
export function shouldSimulateFailure(email = '') {
  return String(email).trim().toLowerCase().endsWith('@fail.test')
}

export function readCollection(key) {
  try {
    const raw = localStorage.getItem(key)
    const parsed = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export function writeCollection(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Private browsing can block storage, but the demo can still run in memory.
  }
}

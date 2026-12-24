export const wait = (ms = 600) => new Promise((resolve) => setTimeout(resolve, ms))

/** Simulated network failure hook for QA: addresses ending in @fail.test reject. */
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
    // Storage can be unavailable in private browsing; the demo still works in memory.
  }
}

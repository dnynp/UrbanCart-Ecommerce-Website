import { readCollection, shouldSimulateFailure, wait, writeCollection } from './api'
import { DEMO_MODE } from './runtime'
import { apiRequest } from './http'

const STORAGE_KEY = 'urbancart-newsletter'

/** Demo mode saves the email in this browser; API mode subscribes it on the server. */
export async function subscribeToNewsletter(email) {
  if (DEMO_MODE) {
    await wait(650)
    if (shouldSimulateFailure(email)) {
      throw new Error('We could not reach the newsletter service. Please try again.')
    }
    const normalized = email.trim().toLowerCase()
    const existing = readCollection(STORAGE_KEY)
    if (!existing.includes(normalized)) {
      writeCollection(STORAGE_KEY, [...existing, normalized])
    }
    return { email: normalized }
  }

  return apiRequest('/newsletter', {
    method: 'POST',
    auth: false,
    body: { email: email.trim().toLowerCase() },
  })
}

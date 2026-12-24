import { readCollection, shouldSimulateFailure, wait, writeCollection } from './api'
import { DEMO_MODE } from './runtime'
import { apiRequest } from './http'

const STORAGE_KEY = 'urbancart-messages'

/** Demo mode stores messages locally; API mode sends them to the Spring Boot backend. */
export async function submitContactMessage(payload) {
  if (DEMO_MODE) {
    await wait(800)
    if (shouldSimulateFailure(payload.email)) {
      throw new Error('We could not send your message just now. Please try again.')
    }
    const ticketId = `VY-${Math.random().toString(36).slice(2, 7).toUpperCase()}`
    const messages = readCollection(STORAGE_KEY)
    writeCollection(STORAGE_KEY, [
      ...messages,
      { ...payload, ticketId, createdAt: new Date().toISOString() },
    ])
    return { ticketId }
  }

  return apiRequest('/contact', {
    method: 'POST',
    auth: false,
    body: {
      name: payload.name,
      email: payload.email,
      topic: payload.subject,
      message: payload.message,
    },
  })
}

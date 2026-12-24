import { apiRequest, apiRequestWithMeta } from './http'

export async function fetchOrders({ page = 0, size = 50 } = {}) {
  return apiRequestWithMeta(`/orders?page=${page}&size=${size}`)
}

export async function fetchOrder(orderId) {
  return apiRequest(`/orders/${encodeURIComponent(orderId)}`)
}

export async function placeCheckoutOrder(payload, idempotencyKey) {
  return apiRequest('/checkout/orders', {
    method: 'POST',
    body: payload,
    headers: idempotencyKey ? { 'Idempotency-Key': idempotencyKey } : {},
  })
}

export async function fetchCheckoutSummary(payload) {
  return apiRequest('/checkout/summary', {
    method: 'POST',
    body: payload,
  })
}

export async function cancelOrder(orderId) {
  return apiRequest(`/orders/${encodeURIComponent(orderId)}/cancel`, { method: 'POST' })
}

export async function requestOrderReturn(orderId, reason) {
  return apiRequest(`/orders/${encodeURIComponent(orderId)}/return`, {
    method: 'POST',
    body: { reason },
  })
}

export async function fetchAddresses() {
  return apiRequest('/addresses')
}

/** Create a Razorpay order intent for an order that is awaiting payment. */
export async function initiatePayment(orderId) {
  return apiRequest('/payments/initiate', {
    method: 'POST',
    body: { orderId },
  })
}

/** Sandbox-only: emulate the hosted Razorpay checkout completing. */
export async function simulatePayment(providerOrderId, outcome = 'SUCCESS') {
  return apiRequest('/payments/sandbox/simulate', {
    method: 'POST',
    body: { providerOrderId, outcome },
  })
}

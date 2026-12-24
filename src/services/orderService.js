import { DEMO_NOTICE, PAYMENT_METHODS, SHIPPING_METHODS } from '@/utils/constants'
import { wait } from './api'
import { DEMO_MODE } from './runtime'
import { mapOrder, toCheckoutRequest } from './mappers'
import { placeCheckoutOrder, fetchOrder, initiatePayment, simulatePayment } from './orderApi'

function createOrderNumber() {
  const stamp = Date.now().toString(36).toUpperCase().slice(-5)
  const random = Math.floor(100 + Math.random() * 900)
  return `VY-${stamp}${random}`
}

/**
 * Places a demo order entirely in the browser. It does not process payments or
 * accept and store sensitive payment fields.
 */
export async function placeDemoOrder({ customer, lines, totals, paymentMethod }) {
  await wait(1100)

  const payment =
    PAYMENT_METHODS.find((method) => method.id === paymentMethod) || PAYMENT_METHODS[0]
  const shipping =
    SHIPPING_METHODS.find((method) => method.id === totals.shippingMethod) || SHIPPING_METHODS[0]

  return {
    id: createOrderNumber(),
    createdAt: new Date().toISOString(),
    status: 'Demo order placed',
    demo: true,
    notice: DEMO_NOTICE,
    customer: {
      email: customer.email,
      firstName: customer.firstName,
      lastName: customer.lastName,
      phone: customer.phone,
    },
    shippingAddress: {
      address1: customer.address1,
      address2: customer.address2 || '',
      city: customer.city,
      region: customer.region,
      postalCode: customer.postalCode,
      country: customer.country,
    },
    shippingMethod: { id: shipping.id, name: shipping.name, description: shipping.description },
    paymentMethod: { id: payment.id, label: payment.label },
    items: lines.map((line) => ({
      productId: line.productId,
      slug: line.slug,
      name: line.name,
      image: line.image,
      price: line.price,
      quantity: line.quantity,
      color: line.color,
      size: line.size,
    })),
    totals: {
      subtotal: totals.subtotal,
      discount: totals.discount,
      shipping: totals.shipping,
      tax: totals.tax,
      total: totals.total,
      couponCode: totals.couponCode || '',
    },
  }
}

/**
 * Places a real order through the Spring Boot API. The server recalculates
 * prices, stock, and totals; the client sends only variant IDs and quantities.
 */
export async function placeApiOrder({
  values,
  lines,
  couponCode,
  addressId,
  idempotencyKey,
}) {
  const payload = toCheckoutRequest(values, lines, couponCode, addressId)
  const order = mapOrder(await placeCheckoutOrder(payload, idempotencyKey))

  // In the Razorpay sandbox, create a payment intent and emulate hosted
  // checkout for non-COD orders. This app never collects card or UPI details.
  if (values.paymentMethod !== 'cash-on-delivery') {
    try {
      const intent = await initiatePayment(order.id)
      await simulatePayment(intent.providerOrderId, 'SUCCESS')
      return mapOrder(await fetchOrder(order.id))
    } catch {
      // The order remains PENDING_PAYMENT. The confirmation page shows its
      // actual status and gives the customer a way to retry.
    }
  }
  return order
}

export function placeOrder(args) {
  return DEMO_MODE ? placeDemoOrder(args) : placeApiOrder(args)
}

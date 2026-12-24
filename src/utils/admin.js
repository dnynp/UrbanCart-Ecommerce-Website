/**
 * Shared admin panel vocabulary. The order state machine mirrors the Spring
 * Boot `CustomerOrder.TRANSITIONS` table; payment-controlled states
 * (PENDING_PAYMENT, PAID, PAYMENT_FAILED) can only be reached through the
 * payment workflow, never through the admin status endpoint.
 */
import { formatDate } from './format'

/** Demo-mode credentials documented in the README; API mode uses backend roles. */
export const DEMO_ADMIN_EMAIL = 'admin@urbancart.test'
export const DEMO_ADMIN_NAME = 'Dnyaneshwar Patil'

export const ORDER_STATUSES = [
  'PENDING_PAYMENT',
  'PAID',
  'PROCESSING',
  'SHIPPED',
  'DELIVERED',
  'CANCELLED',
  'PAYMENT_FAILED',
  'RETURN_REQUESTED',
  'RETURNED',
  'REFUNDED',
]

export const PAYMENT_CONTROLLED_STATUSES = new Set(['PENDING_PAYMENT', 'PAID', 'PAYMENT_FAILED'])

export const ORDER_TRANSITIONS = {
  PENDING_PAYMENT: ['PAID', 'CANCELLED', 'PAYMENT_FAILED'],
  PAYMENT_FAILED: ['PAID', 'CANCELLED'],
  PAID: ['PROCESSING', 'CANCELLED'],
  PROCESSING: ['SHIPPED', 'CANCELLED'],
  SHIPPED: ['DELIVERED'],
  DELIVERED: ['RETURN_REQUESTED'],
  RETURN_REQUESTED: ['RETURNED', 'DELIVERED'],
  RETURNED: ['REFUNDED'],
  CANCELLED: [],
  REFUNDED: [],
}

export const ORDER_STATUS_LABELS = {
  PENDING_PAYMENT: 'Pending payment',
  PAID: 'Paid',
  PROCESSING: 'Processing',
  SHIPPED: 'Shipped',
  DELIVERED: 'Delivered',
  CANCELLED: 'Cancelled',
  PAYMENT_FAILED: 'Payment failed',
  RETURN_REQUESTED: 'Return requested',
  RETURNED: 'Returned',
  REFUNDED: 'Refunded',
}

export const PAYMENT_STATUS_LABELS = {
  PENDING: 'Pending',
  PAID: 'Paid',
  FAILED: 'Failed',
  REFUNDED: 'Refunded',
  PARTIALLY_REFUNDED: 'Partially refunded',
}

const STATUS_TONES = {
  PAID: 'positive',
  PROCESSING: 'info',
  SHIPPED: 'info',
  DELIVERED: 'positive',
  PENDING_PAYMENT: 'warning',
  RETURN_REQUESTED: 'warning',
  PAYMENT_FAILED: 'danger',
  CANCELLED: 'danger',
  RETURNED: 'neutral',
  REFUNDED: 'neutral',
  ACTIVE: 'positive',
  APPROVED: 'positive',
  PENDING: 'warning',
  DISABLED: 'danger',
  LOCKED: 'danger',
  REJECTED: 'danger',
  INACTIVE: 'neutral',
  DRAFT: 'neutral',
}

export function allowedOrderTransitions(status) {
  return (ORDER_TRANSITIONS[status] || []).filter(
    (target) => !PAYMENT_CONTROLLED_STATUSES.has(target)
  )
}

export function orderStatusLabel(status) {
  if (!status) return 'Unknown'
  return ORDER_STATUS_LABELS[status] || String(status).replace(/_/g, ' ').toLowerCase()
}

export function statusLabel(status) {
  if (!status) return 'Unknown'
  return String(status).charAt(0) + String(status).slice(1).toLowerCase()
}

export function statusTone(status) {
  return STATUS_TONES[status] || 'neutral'
}

export const CUSTOMER_STATUSES = ['ACTIVE', 'DISABLED', 'LOCKED']
export const CUSTOMER_ROLES = ['CUSTOMER', 'ADMIN']
export const REVIEW_STATUSES = ['PENDING', 'APPROVED', 'REJECTED']

export const COUPON_TYPES = [
  { value: 'PERCENT', label: 'Percentage off' },
  { value: 'FIXED', label: 'Fixed amount off' },
  { value: 'SHIPPING', label: 'Free shipping' },
]

export const COUPON_TYPE_LABELS = {
  PERCENT: 'Percentage off',
  FIXED: 'Fixed amount off',
  SHIPPING: 'Free shipping',
}

export const PRODUCT_BADGES = [
  { value: '', label: 'No badge' },
  { value: 'bestseller', label: 'Bestseller' },
  { value: 'new', label: 'New' },
  { value: 'limited', label: 'Limited edition' },
  { value: 'sale', label: 'Sale' },
]

export function formatDateTime(value) {
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '—'
  return `${formatDate(date, { day: 'numeric', month: 'short', year: 'numeric' })}, ${new Intl.DateTimeFormat(
    'en-IN',
    { hour: 'numeric', minute: '2-digit' }
  ).format(date)}`
}

export function formatPlainNumber(value) {
  const parsed = Number(value)
  if (!Number.isFinite(parsed)) return '0'
  return new Intl.NumberFormat('en-IN').format(parsed)
}

/** Convert an ISO timestamp into the value format a datetime-local input expects. */
export function toDateTimeLocal(value) {
  if (!value) return ''
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  const pad = (part) => String(part).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(
    date.getHours()
  )}:${pad(date.getMinutes())}`
}

/** Convert a datetime-local value back into an ISO timestamp (or null when empty). */
export function fromDateTimeLocal(value) {
  if (!value) return null
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? null : date.toISOString()
}

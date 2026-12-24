import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Eye, RotateCcw, Search, X } from 'lucide-react'
import {
  AdminButton,
  AdminCard,
  AdminModal,
  AdminPagination,
  EmptyRow,
  ErrorState,
  FormAlert,
  LoadingState,
  PageHeader,
  StatusPill,
} from '@/components/admin/AdminUi'
import { useAdminResource } from '@/hooks/useAdminResource'
import { toast } from '@/context/toastStore'
import { fetchOrder, fetchOrders, updateOrderStatus } from '@/services/adminService'
import {
  ORDER_STATUSES,
  PAYMENT_STATUS_LABELS,
  formatDateTime,
  formatPlainNumber,
  orderStatusLabel,
  statusLabel,
  statusTone,
} from '@/utils/admin'
import {
  adminFilterBar,
  adminInput,
  adminLabel,
  adminSelect,
  adminTd,
  adminTextarea,
  adminTh,
} from '@/utils/adminStyles'
import { formatPrice } from '@/utils/format'
import { cn } from '@/utils/cn'
import { useDocumentMeta } from '@/hooks/useDocumentMeta'

const PAGE_SIZE = 10

const PAYMENT_METHOD_LABELS = {
  upi: 'UPI',
  card: 'Credit / debit card',
  netbanking: 'Net banking',
  'cash-on-delivery': 'Cash on delivery',
  cod: 'Cash on delivery',
  wallet: 'Wallet',
  'demo-card': 'Demo card',
  'demo-wallet': 'Demo wallet',
}

function DetailRow({ label, children }) {
  return (
    <div>
      <dt className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted">{label}</dt>
      <dd className="mt-1 text-sm leading-6 text-ink">{children}</dd>
    </div>
  )
}

export default function AdminOrdersPage() {
  useDocumentMeta({
    title: 'Admin orders',
    description: 'Review UrbanCart orders, inspect order details and move fulfilment status forward.',
  })

  const [searchParams] = useSearchParams()
  const initialSearch = searchParams.get('search') || ''
  const initialStatus = ORDER_STATUSES.includes(searchParams.get('status')) ? searchParams.get('status') : ''

  const [searchInput, setSearchInput] = useState(initialSearch)
  const [statusInput, setStatusInput] = useState(initialStatus)
  const [applied, setApplied] = useState({ search: initialSearch.trim(), status: initialStatus })
  const [page, setPage] = useState(0)
  const listResource = useAdminResource(
    `orders:${applied.status}:${applied.search}:${page}`,
    () => fetchOrders({ status: applied.status, search: applied.search, page, size: PAGE_SIZE })
  )
  const list = { loading: listResource.loading, error: listResource.error, data: listResource.data }
  const reloadList = listResource.reload

  const [selectedId, setSelectedId] = useState(null)
  const detailResource = useAdminResource(
    selectedId ? `order:${selectedId}` : null,
    () => fetchOrder(selectedId)
  )
  const detail = selectedId ? detailResource.data : null
  const detailLoading = detailResource.loading
  const detailError = detailResource.error

  const [target, setTarget] = useState('')
  const [carrier, setCarrier] = useState('')
  const [trackingNumber, setTrackingNumber] = useState('')
  const [note, setNote] = useState('')
  const [updating, setUpdating] = useState(false)
  const [updateError, setUpdateError] = useState('')

  const openOrder = (orderId) => {
    setTarget('')
    setCarrier('')
    setTrackingNumber('')
    setNote('')
    setUpdateError('')
    setSelectedId(orderId)
  }

  const closeOrder = () => setSelectedId(null)

  const applyFilters = (event) => {
    event.preventDefault()
    setPage(0)
    const next = { search: searchInput.trim(), status: statusInput }
    if (next.search === applied.search && next.status === applied.status) {
      reloadList()
    } else {
      setApplied(next)
    }
  }

  const resetFilters = () => {
    setSearchInput('')
    setStatusInput('')
    setPage(0)
    setApplied({ search: '', status: '' })
  }

  const hasFilters = Boolean(applied.search || applied.status)
  const rows = list.data?.data || []
  const meta = list.data?.meta

  const handleUpdateStatus = async (event) => {
    event.preventDefault()
    if (!target) {
      setUpdateError('Choose the next status for this order.')
      return
    }
    setUpdating(true)
    setUpdateError('')
    try {
      const updated = await updateOrderStatus(selectedId, {
        status: target,
        carrier: carrier.trim() || undefined,
        trackingNumber: trackingNumber.trim() || undefined,
        note: note.trim() || undefined,
      })
      detailResource.mutate(updated)
      setTarget('')
      setCarrier('')
      setTrackingNumber('')
      setNote('')
      toast.success('Order updated', `${updated.orderNumber} is now ${orderStatusLabel(updated.status).toLowerCase()}.`)
      reloadList()
    } catch (error) {
      setUpdateError(error.message || 'The order status could not be updated.')
    } finally {
      setUpdating(false)
    }
  }

  const transitions = detail?.allowedTransitions || []

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Store operations"
        title="Orders"
        description="Track every order from payment through delivery. Open an order to inspect its items, address and fulfilment status."
      />

      <form className={adminFilterBar} onSubmit={applyFilters} role="search" aria-label="Filter orders">
        <div className="min-w-0 flex-1">
          <label htmlFor="orders-search" className={adminLabel}>
            Search orders
          </label>
          <div className="relative">
            <Search
              size={15}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted"
              aria-hidden="true"
            />
            <input
              id="orders-search"
              type="search"
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder="Order number, customer or product"
              className={cn(adminInput, 'pl-9')}
            />
          </div>
        </div>
        <div className="sm:w-52">
          <label htmlFor="orders-status" className={adminLabel}>
            Status
          </label>
          <select
            id="orders-status"
            value={statusInput}
            onChange={(event) => setStatusInput(event.target.value)}
            className={adminSelect}
          >
            <option value="">All statuses</option>
            {ORDER_STATUSES.map((status) => (
              <option key={status} value={status}>
                {orderStatusLabel(status)}
              </option>
            ))}
          </select>
        </div>
        <div className="flex items-end gap-2">
          <AdminButton type="submit" icon={Search}>
            Apply
          </AdminButton>
          {hasFilters && (
            <AdminButton variant="secondary" icon={RotateCcw} onClick={resetFilters}>
              Clear
            </AdminButton>
          )}
        </div>
      </form>

      <AdminCard className="overflow-hidden">
        {list.loading && !list.data && <LoadingState label="Loading orders…" />}
        {list.error && !list.data && <div className="p-4"><ErrorState message={list.error} onRetry={reloadList} /></div>}
        {list.data && (
          <>
            <div className="flex items-center justify-between gap-3 border-b border-line/10 px-4 py-3 sm:px-5">
              <p className="text-sm font-semibold text-ink">
                {formatPlainNumber(meta?.totalElements ?? rows.length)} {rows.length === 1 ? 'order' : 'orders'}
              </p>
              {list.loading && <span className="text-xs text-muted">Updating…</span>}
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[780px] border-collapse text-left">
                <thead className="border-b border-line/10 bg-bg/40">
                  <tr>
                    <th scope="col" className={adminTh}>Order</th>
                    <th scope="col" className={adminTh}>Status</th>
                    <th scope="col" className={adminTh}>Payment</th>
                    <th scope="col" className={cn(adminTh, 'text-center')}>Items</th>
                    <th scope="col" className={cn(adminTh, 'text-right')}>Total</th>
                    <th scope="col" className={adminTh}>Placed</th>
                    <th scope="col" className={cn(adminTh, 'text-right')}>Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line/10">
                  {!list.loading && rows.length === 0 && (
                    <EmptyRow colSpan={7}>
                      No orders match these filters. Try clearing the search or status.
                    </EmptyRow>
                  )}
                  {rows.map((order) => (
                    <tr
                      key={order.id}
                      data-order-number={order.orderNumber}
                      data-order-status={order.status}
                      className="transition-colors hover:bg-line/[0.04]"
                    >
                      <td className={adminTd}>
                        <p className="font-semibold text-ink">{order.orderNumber}</p>
                        <p className="mt-0.5 max-w-[220px] truncate text-xs text-muted">
                          {order.firstItemName || '—'}
                        </p>
                      </td>
                      <td className={adminTd}>
                        <StatusPill tone={statusTone(order.status)}>{orderStatusLabel(order.status)}</StatusPill>
                      </td>
                      <td className={adminTd}>
                        <span className="text-xs font-medium text-muted">
                          {PAYMENT_STATUS_LABELS[order.paymentStatus] || statusLabel(order.paymentStatus)}
                        </span>
                      </td>
                      <td className={cn(adminTd, 'text-center tabular-nums')}>{order.itemCount}</td>
                      <td className={cn(adminTd, 'text-right font-semibold tabular-nums')}>
                        {formatPrice(order.total)}
                      </td>
                      <td className={cn(adminTd, 'whitespace-nowrap text-xs text-muted')}>
                        {formatDateTime(order.placedAt)}
                      </td>
                      <td className={cn(adminTd, 'text-right')}>
                        <AdminButton
                          variant="secondary"
                          size="sm"
                          icon={Eye}
                          aria-label={`View order ${order.orderNumber}`}
                          onClick={() => openOrder(order.id)}
                        >
                          View
                        </AdminButton>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {meta && (
              <AdminPagination
                label="Orders pagination"
                page={meta.page}
                totalPages={meta.totalPages}
                totalElements={meta.totalElements}
                onChange={setPage}
              />
            )}
          </>
        )}
      </AdminCard>

      <AdminModal
        open={Boolean(selectedId)}
        onClose={closeOrder}
        title={detail ? `Order ${detail.orderNumber}` : 'Order details'}
        description={detail ? `${formatDateTime(detail.placedAt)} · ${orderStatusLabel(detail.status)}` : undefined}
        size="lg"
        footer={
          <AdminButton variant="secondary" icon={X} onClick={closeOrder}>
            Close
          </AdminButton>
        }
      >
        {detailLoading && <LoadingState label="Loading order…" />}
        {detailError && <ErrorState message={detailError} onRetry={detailResource.reload} />}
        {detail && !detailLoading && !detailError && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center gap-2">
              <StatusPill tone={statusTone(detail.status)}>{orderStatusLabel(detail.status)}</StatusPill>
              <StatusPill tone={detail.paymentStatus === 'PAID' ? 'positive' : 'neutral'}>
                Payment: {PAYMENT_STATUS_LABELS[detail.paymentStatus] || statusLabel(detail.paymentStatus)}
              </StatusPill>
              <StatusPill tone="neutral">
                {PAYMENT_METHOD_LABELS[detail.paymentMethod] || statusLabel(detail.paymentMethod)}
              </StatusPill>
            </div>

            <div className="grid gap-5 rounded-xl border border-line/10 bg-bg p-4 sm:grid-cols-2">
              <dl className="space-y-4">
                <DetailRow label="Customer">
                  <span className="block font-medium">{detail.customerName}</span>
                  <span className="block text-muted">{detail.customerEmail}</span>
                  {detail.customerPhone && <span className="block text-muted">{detail.customerPhone}</span>}
                </DetailRow>
                <DetailRow label="Shipping address">
                  {detail.shippingLine1}
                  {detail.shippingLine2 ? `, ${detail.shippingLine2}` : ''}
                  <br />
                  {[detail.shippingCity, detail.shippingState, detail.shippingPostalCode]
                    .filter(Boolean)
                    .join(', ')}
                  {detail.shippingCountry ? ` · ${detail.shippingCountry}` : ''}
                </DetailRow>
              </dl>
              <dl className="space-y-4">
                <DetailRow label="Shipping method">
                  {detail.shippingName || statusLabel(detail.shippingMethod)}
                </DetailRow>
                <DetailRow label="Shipment">
                  {detail.shipment ? (
                    <>
                      <span className="block font-medium">{detail.shipment.carrier}</span>
                      <span className="block text-muted">Tracking: {detail.shipment.trackingNumber}</span>
                      {detail.shipment.deliveredAt ? (
                        <span className="block text-muted">Delivered {formatDateTime(detail.shipment.deliveredAt)}</span>
                      ) : detail.shipment.shippedAt ? (
                        <span className="block text-muted">Shipped {formatDateTime(detail.shipment.shippedAt)}</span>
                      ) : null}
                    </>
                  ) : (
                    <span className="text-muted">Not shipped yet</span>
                  )}
                </DetailRow>
                {detail.notes && <DetailRow label="Customer notes">{detail.notes}</DetailRow>}
              </dl>
            </div>

            <div>
              <h3 className="mb-2 text-sm font-semibold text-ink">Items</h3>
              <div className="overflow-x-auto rounded-xl border border-line/10">
                <table className="w-full min-w-[440px] border-collapse text-left">
                  <thead className="border-b border-line/10 bg-bg/60">
                    <tr>
                      <th scope="col" className={adminTh}>Product</th>
                      <th scope="col" className={cn(adminTh, 'text-center')}>Qty</th>
                      <th scope="col" className={cn(adminTh, 'text-right')}>Line total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line/10">
                    {detail.items.map((item) => (
                      <tr key={item.id}>
                        <td className={adminTd}>
                          <p className="font-medium">{item.productName}</p>
                          <p className="mt-0.5 text-xs text-muted">
                            {[item.color, item.size].filter(Boolean).join(' · ') || 'Standard'}
                            {item.sku ? ` · ${item.sku}` : ''}
                          </p>
                        </td>
                        <td className={cn(adminTd, 'text-center tabular-nums')}>{item.quantity}</td>
                        <td className={cn(adminTd, 'text-right font-medium tabular-nums')}>
                          {formatPrice(item.lineTotal)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <dl className="ml-auto w-full max-w-xs space-y-1.5 text-sm">
              <div className="flex justify-between gap-4">
                <dt className="text-muted">Subtotal</dt>
                <dd className="tabular-nums">{formatPrice(detail.subtotal)}</dd>
              </div>
              {detail.discount > 0 && (
                <div className="flex justify-between gap-4">
                  <dt className="text-muted">Discount{detail.couponCode ? ` (${detail.couponCode})` : ''}</dt>
                  <dd className="tabular-nums text-accent-strong">−{formatPrice(detail.discount)}</dd>
                </div>
              )}
              <div className="flex justify-between gap-4">
                <dt className="text-muted">Shipping</dt>
                <dd className="tabular-nums">{detail.shipping === 0 ? 'Free' : formatPrice(detail.shipping)}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-muted">GST (18%)</dt>
                <dd className="tabular-nums">{formatPrice(detail.tax)}</dd>
              </div>
              <div className="flex justify-between gap-4 border-t border-line/10 pt-2 text-base font-semibold">
                <dt>Total</dt>
                <dd className="tabular-nums">{formatPrice(detail.total)}</dd>
              </div>
            </dl>

            <form
              onSubmit={handleUpdateStatus}
              className="space-y-4 rounded-xl border border-line/10 bg-bg p-4"
              aria-label="Update order status"
            >
              <div>
                <h3 className="text-sm font-semibold text-ink">Update order status</h3>
                <p className="mt-1 text-xs leading-5 text-muted">
                  Payment states are managed by the payment workflow. Only fulfilment steps that are
                  valid from the current status are offered here.
                </p>
              </div>
              <FormAlert>{updateError}</FormAlert>
              {transitions.length === 0 ? (
                <p className="text-sm text-muted">
                  This order is in a final state and cannot be moved further.
                </p>
              ) : (
                <>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="order-new-status" className={adminLabel}>
                        New status
                      </label>
                      <select
                        id="order-new-status"
                        value={target}
                        onChange={(event) => setTarget(event.target.value)}
                        className={adminSelect}
                      >
                        <option value="">Choose a status…</option>
                        {transitions.map((status) => (
                          <option key={status} value={status}>
                            {orderStatusLabel(status)}
                          </option>
                        ))}
                      </select>
                    </div>
                    {target === 'SHIPPED' && (
                      <div>
                        <label htmlFor="order-carrier" className={adminLabel}>
                          Carrier
                        </label>
                        <input
                          id="order-carrier"
                          type="text"
                          value={carrier}
                          onChange={(event) => setCarrier(event.target.value)}
                          placeholder="UrbanCart Express"
                          className={adminInput}
                        />
                      </div>
                    )}
                    {target === 'SHIPPED' && (
                      <div>
                        <label htmlFor="order-tracking" className={adminLabel}>
                          Tracking number
                        </label>
                        <input
                          id="order-tracking"
                          type="text"
                          value={trackingNumber}
                          onChange={(event) => setTrackingNumber(event.target.value)}
                          placeholder="VY123456789"
                          className={adminInput}
                        />
                      </div>
                    )}
                  </div>
                  <div>
                    <label htmlFor="order-note" className={adminLabel}>
                      Note (optional)
                    </label>
                    <textarea
                      id="order-note"
                      value={note}
                      onChange={(event) => setNote(event.target.value)}
                      placeholder="Shared with the customer in order updates"
                      className={adminTextarea}
                      rows={2}
                    />
                  </div>
                  <div className="flex justify-end">
                    <AdminButton type="submit" loading={updating}>
                      Update status
                    </AdminButton>
                  </div>
                </>
              )}
            </form>
          </div>
        )}
      </AdminModal>
    </div>
  )
}

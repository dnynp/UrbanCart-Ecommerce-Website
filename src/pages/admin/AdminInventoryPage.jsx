import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Boxes, Pencil } from 'lucide-react'
import {
  AdminButton,
  AdminCard,
  AdminModal,
  AdminPagination,
  EmptyRow,
  ErrorState,
  Field,
  FormAlert,
  LoadingState,
  PageHeader,
  StatusPill,
} from '@/components/admin/AdminUi'
import { useAdminResource } from '@/hooks/useAdminResource'
import { toast } from '@/context/toastStore'
import { fetchInventory, setInventoryStock } from '@/services/adminService'
import { formatDateTime, formatPlainNumber } from '@/utils/admin'
import { adminCheckbox, adminInput, adminTd, adminTh } from '@/utils/adminStyles'
import { cn } from '@/utils/cn'
import { useDocumentMeta } from '@/hooks/useDocumentMeta'

const PAGE_SIZE = 10

function inventoryTone(row) {
  if (!row.active || !row.productActive) return { tone: 'neutral', label: 'Inactive' }
  if (row.lowStock) return { tone: 'warning', label: 'Low stock' }
  return { tone: 'positive', label: 'In stock' }
}

export default function AdminInventoryPage() {
  useDocumentMeta({
    title: 'Admin inventory',
    description: 'Monitor stock across every product variant and adjust on-hand quantities.',
  })

  const [searchParams] = useSearchParams()
  const initialLowStock = ['1', 'true'].includes(searchParams.get('lowStock'))
  const [lowStockOnly, setLowStockOnly] = useState(initialLowStock)
  const [page, setPage] = useState(0)
  const listResource = useAdminResource(
    `inventory:${lowStockOnly ? 'low' : 'all'}:${page}`,
    () => fetchInventory({ lowStockOnly, page, size: PAGE_SIZE })
  )
  const list = { loading: listResource.loading, error: listResource.error, data: listResource.data }
  const reload = listResource.reload

  const [adjustItem, setAdjustItem] = useState(null)
  const [quantity, setQuantity] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const toggleLowStock = (checked) => {
    setPage(0)
    setLowStockOnly(checked)
  }

  const openAdjust = (row) => {
    setAdjustItem(row)
    setQuantity(String(row.quantity))
    setError('')
  }

  const closeAdjust = () => {
    if (saving) return
    setAdjustItem(null)
  }

  const handleSave = async (event) => {
    event.preventDefault()
    if (!adjustItem) return
    const parsed = Number(quantity)
    if (quantity === '' || !Number.isInteger(parsed) || parsed < 0) {
      setError('Stock must be a whole number of zero or more.')
      return
    }
    if (parsed < adjustItem.reservedQuantity) {
      setError(`Stock cannot be below the ${adjustItem.reservedQuantity} units reserved by open orders.`)
      return
    }
    setSaving(true)
    setError('')
    try {
      const updated = await setInventoryStock(adjustItem.variantId, parsed)
      toast.success('Stock updated', `${updated.productName} (${updated.sku}) now has ${updated.quantity} units on hand.`)
      setAdjustItem(null)
      reload()
    } catch (saveError) {
      setError(saveError.message || 'Stock could not be updated.')
    } finally {
      setSaving(false)
    }
  }

  const rows = list.data?.data || []
  const meta = list.data?.meta

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Store operations"
        title="Inventory"
        description="Watch available stock per variant, catch low-stock lines early and correct on-hand quantities."
      />

      <AdminCard className="flex flex-wrap items-center justify-between gap-3 p-4">
        <label htmlFor="inventory-low-stock" className="inline-flex items-center gap-2.5 text-sm font-medium text-ink">
          <input
            id="inventory-low-stock"
            type="checkbox"
            checked={lowStockOnly}
            onChange={(event) => toggleLowStock(event.target.checked)}
            className={adminCheckbox}
          />
          Low stock only
          <span className="font-normal text-muted">(10 or fewer available)</span>
        </label>
        <p className="text-xs text-muted">Sorted by available units, lowest first</p>
      </AdminCard>

      <AdminCard className="overflow-hidden">
        {list.loading && !list.data && <LoadingState label="Loading inventory…" />}
        {list.error && !list.data && (
          <div className="p-4">
            <ErrorState message={list.error} onRetry={reload} />
          </div>
        )}
        {list.data && (
          <>
            <div className="flex items-center justify-between gap-3 border-b border-line/10 px-4 py-3 sm:px-5">
              <p className="text-sm font-semibold text-ink">
                {formatPlainNumber(meta?.totalElements ?? rows.length)}{' '}
                {rows.length === 1 ? 'variant' : 'variants'}
              </p>
              {list.loading && <span className="text-xs text-muted">Updating…</span>}
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[820px] border-collapse text-left">
                <thead className="border-b border-line/10 bg-bg/40">
                  <tr>
                    <th scope="col" className={adminTh}>Product</th>
                    <th scope="col" className={adminTh}>SKU</th>
                    <th scope="col" className={cn(adminTh, 'text-right')}>On hand</th>
                    <th scope="col" className={cn(adminTh, 'text-right')}>Reserved</th>
                    <th scope="col" className={cn(adminTh, 'text-right')}>Available</th>
                    <th scope="col" className={adminTh}>Status</th>
                    <th scope="col" className={cn(adminTh, 'text-right')}>Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line/10">
                  {!list.loading && rows.length === 0 && (
                    <EmptyRow colSpan={7}>
                      {lowStockOnly
                        ? 'Nothing is running low right now. Every active variant has healthy stock.'
                        : 'No inventory records yet. Add a product variant to get started.'}
                    </EmptyRow>
                  )}
                  {rows.map((row) => {
                    const status = inventoryTone(row)
                    return (
                      <tr
                        key={row.variantId}
                        data-sku={row.sku}
                        data-quantity={row.quantity}
                        className="transition-colors hover:bg-line/[0.04]"
                      >
                        <td className={adminTd}>
                          <p className="max-w-[260px] truncate font-semibold text-ink">{row.productName}</p>
                          <p className="mt-0.5 text-xs text-muted">
                            {[row.color, row.size].filter(Boolean).join(' · ') || 'Standard'}
                            {row.updatedAt ? ` · updated ${formatDateTime(row.updatedAt)}` : ''}
                          </p>
                        </td>
                        <td className={cn(adminTd, 'whitespace-nowrap font-mono text-xs text-muted')}>{row.sku}</td>
                        <td className={cn(adminTd, 'text-right font-semibold tabular-nums')}>
                          {formatPlainNumber(row.quantity)}
                        </td>
                        <td className={cn(adminTd, 'text-right tabular-nums text-muted')}>
                          {formatPlainNumber(row.reservedQuantity)}
                        </td>
                        <td className={cn(adminTd, 'text-right font-semibold tabular-nums')}>
                          {formatPlainNumber(row.available)}
                        </td>
                        <td className={adminTd}>
                          <StatusPill tone={status.tone}>{status.label}</StatusPill>
                        </td>
                        <td className={cn(adminTd, 'text-right')}>
                          <AdminButton
                            variant="secondary"
                            size="sm"
                            icon={Pencil}
                            aria-label={`Adjust stock for ${row.sku}`}
                            onClick={() => openAdjust(row)}
                          >
                            Adjust
                          </AdminButton>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
            {meta && (
              <AdminPagination
                label="Inventory pagination"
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
        open={Boolean(adjustItem)}
        onClose={closeAdjust}
        title={adjustItem ? `Adjust stock · ${adjustItem.sku}` : 'Adjust stock'}
        description={adjustItem ? `${adjustItem.productName}${adjustItem.color || adjustItem.size ? ` · ${[adjustItem.color, adjustItem.size].filter(Boolean).join(' / ')}` : ''}` : undefined}
        size="sm"
        footer={
          <>
            <AdminButton variant="secondary" onClick={closeAdjust} disabled={saving}>
              Cancel
            </AdminButton>
            <AdminButton type="submit" form="inventory-form" loading={saving}>
              Save stock
            </AdminButton>
          </>
        }
      >
        {adjustItem && (
          <form id="inventory-form" onSubmit={handleSave} className="space-y-4" noValidate>
            <FormAlert>{error}</FormAlert>
            <dl className="grid grid-cols-3 gap-2 rounded-xl border border-line/10 bg-bg p-3 text-center">
              <div>
                <dt className="text-[11px] font-semibold text-muted">On hand</dt>
                <dd className="mt-1 font-display text-lg font-semibold tabular-nums">{adjustItem.quantity}</dd>
              </div>
              <div>
                <dt className="text-[11px] font-semibold text-muted">Reserved</dt>
                <dd className="mt-1 font-display text-lg font-semibold tabular-nums">{adjustItem.reservedQuantity}</dd>
              </div>
              <div>
                <dt className="text-[11px] font-semibold text-muted">Available</dt>
                <dd className="mt-1 font-display text-lg font-semibold tabular-nums">{adjustItem.available}</dd>
              </div>
            </dl>
            <Field
              label="New stock quantity"
              htmlFor="inventory-quantity"
              hint={
                adjustItem.reservedQuantity > 0
                  ? `Reserved units: ${adjustItem.reservedQuantity}. Stock cannot go below the reserved count.`
                  : 'Total units on hand. Reserved units are subtracted automatically for availability.'
              }
            >
              <input
                id="inventory-quantity"
                type="number"
                min="0"
                step="1"
                inputMode="numeric"
                value={quantity}
                onChange={(event) => setQuantity(event.target.value)}
                className={adminInput}
                autoFocus
              />
            </Field>
          </form>
        )}
      </AdminModal>

      <div className="flex items-start gap-2 text-xs leading-5 text-muted">
        <Boxes size={14} className="mt-0.5 shrink-0" aria-hidden="true" />
        <p>Low stock means 10 or fewer available units on an active variant. Changes apply immediately to the storefront.</p>
      </div>
    </div>
  )
}

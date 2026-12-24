import { useState } from 'react'
import { Pencil, Plus, TicketPercent, Trash2 } from 'lucide-react'
import {
  AdminButton,
  AdminCard,
  AdminConfirm,
  AdminModal,
  EmptyRow,
  ErrorState,
  Field,
  FormAlert,
  LoadingState,
  PageHeader,
  StatusPill,
} from '@/components/admin/AdminUi'
import { toast } from '@/context/toastStore'
import {
  createCoupon,
  deleteCoupon,
  fetchCoupons,
  updateCoupon,
} from '@/services/adminService'
import {
  COUPON_TYPES,
  COUPON_TYPE_LABELS,
  formatDateTime,
  formatPlainNumber,
  toDateTimeLocal,
} from '@/utils/admin'
import {
  adminCheckbox,
  adminInput,
  adminSelect,
  adminTd,
  adminTh,
} from '@/utils/adminStyles'
import { buildCouponPayload, validateCouponForm } from '@/utils/adminForm'
import { formatPrice } from '@/utils/format'
import { cn } from '@/utils/cn'
import { useAdminResource } from '@/hooks/useAdminResource'
import { useDocumentMeta } from '@/hooks/useDocumentMeta'

function emptyCouponForm() {
  return {
    code: '',
    label: '',
    type: 'PERCENT',
    value: '10',
    minSubtotal: '0',
    usageLimit: '',
    startsAt: '',
    expiresAt: '',
    active: true,
  }
}

function toCouponFormState(coupon) {
  return {
    code: coupon.code || '',
    label: coupon.label || '',
    type: coupon.type || 'PERCENT',
    value: String(coupon.value ?? 0),
    minSubtotal: String(coupon.minSubtotal ?? 0),
    usageLimit: coupon.usageLimit == null ? '' : String(coupon.usageLimit),
    startsAt: toDateTimeLocal(coupon.startsAt),
    expiresAt: toDateTimeLocal(coupon.expiresAt),
    active: coupon.active !== false,
  }
}

function couponValueLabel(coupon) {
  if (coupon.type === 'PERCENT') return `${formatPlainNumber(coupon.value)}% off`
  if (coupon.type === 'FIXED') return `${formatPrice(coupon.value)} off`
  return 'Free shipping'
}

export default function AdminCouponsPage() {
  useDocumentMeta({
    title: 'Admin coupons',
    description: 'Create and manage discount codes for the UrbanCart storefront.',
  })

  const couponsResource = useAdminResource('coupons', fetchCoupons)
  const list = { loading: couponsResource.loading, error: couponsResource.error, data: couponsResource.data }
  const reload = couponsResource.reload

  const [formOpen, setFormOpen] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [form, setForm] = useState(emptyCouponForm)
  const [formError, setFormError] = useState('')
  const [saving, setSaving] = useState(false)

  const [pendingDelete, setPendingDelete] = useState(null)
  const [deleting, setDeleting] = useState(false)

  const updateField = (field, value) => {
    setForm((previous) => {
      if (field === 'type') {
        if (value === 'SHIPPING') return { ...previous, type: value, value: '0' }
        if (previous.type === 'SHIPPING') {
          return { ...previous, type: value, value: value === 'PERCENT' ? '10' : '100' }
        }
        return { ...previous, type: value }
      }
      return { ...previous, [field]: value }
    })
  }

  const openCreate = () => {
    setEditingId(null)
    setForm(emptyCouponForm())
    setFormError('')
    setFormOpen(true)
  }

  const openEdit = (coupon) => {
    setEditingId(coupon.id)
    setForm(toCouponFormState(coupon))
    setFormError('')
    setFormOpen(true)
  }

  const closeForm = () => {
    if (saving) return
    setFormOpen(false)
    setEditingId(null)
    setFormError('')
  }

  const handleSave = async (event) => {
    event.preventDefault()
    const validationError = validateCouponForm(form)
    if (validationError) {
      setFormError(validationError)
      return
    }
    setSaving(true)
    setFormError('')
    try {
      const payload = buildCouponPayload(form)
      if (editingId) {
        const updated = await updateCoupon(editingId, payload)
        toast.success('Coupon updated', `${updated.code} was saved.`)
      } else {
        const created = await createCoupon(payload)
        toast.success('Coupon created', `${created.code} is ready to redeem.`)
      }
      setFormOpen(false)
      setEditingId(null)
      reload()
    } catch (error) {
      setFormError(error.message || 'The coupon could not be saved.')
    } finally {
      setSaving(false)
    }
  }

  const confirmDelete = async () => {
    if (!pendingDelete) return
    setDeleting(true)
    try {
      await deleteCoupon(pendingDelete.id)
      toast.success('Coupon deleted', `${pendingDelete.code} can no longer be redeemed.`)
      setPendingDelete(null)
      reload()
    } catch (error) {
      toast.error('Coupon not deleted', error.message || 'Please try again.')
      setPendingDelete(null)
    } finally {
      setDeleting(false)
    }
  }

  const coupons = list.data || []
  const valueDisabled = form.type === 'SHIPPING'
  const valueLabel =
    form.type === 'PERCENT' ? 'Value (%)' : form.type === 'FIXED' ? 'Value (₹)' : 'Value (fixed at 0)'

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Marketing & catalogue"
        title="Coupons"
        description="Offer percentage discounts, flat rupee savings or free shipping. Codes apply at checkout alongside the storefront's standard offers."
        actions={
          <AdminButton icon={Plus} onClick={openCreate}>
            New coupon
          </AdminButton>
        }
      />

      <AdminCard className="overflow-hidden">
        {list.loading && !list.data && <LoadingState label="Loading coupons…" />}
        {list.error && !list.data && (
          <div className="p-4">
            <ErrorState message={list.error} onRetry={reload} />
          </div>
        )}
        {list.data && (
          <>
            <div className="flex items-center justify-between gap-3 border-b border-line/10 px-4 py-3 sm:px-5">
              <p className="text-sm font-semibold text-ink">
                {formatPlainNumber(coupons.length)} {coupons.length === 1 ? 'coupon' : 'coupons'}
              </p>
              {list.loading && <span className="text-xs text-muted">Updating…</span>}
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[900px] border-collapse text-left">
                <thead className="border-b border-line/10 bg-bg/40">
                  <tr>
                    <th scope="col" className={adminTh}>Code</th>
                    <th scope="col" className={adminTh}>Offer</th>
                    <th scope="col" className={adminTh}>Type</th>
                    <th scope="col" className={cn(adminTh, 'text-right')}>Min subtotal</th>
                    <th scope="col" className={cn(adminTh, 'text-right')}>Used</th>
                    <th scope="col" className={adminTh}>Status</th>
                    <th scope="col" className={adminTh}>Expires</th>
                    <th scope="col" className={cn(adminTh, 'text-right')}>Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line/10">
                  {coupons.length === 0 && (
                    <EmptyRow colSpan={8}>No coupons yet. Create your first discount code.</EmptyRow>
                  )}
                  {coupons.map((coupon) => (
                    <tr
                      key={coupon.id}
                      data-coupon-code={coupon.code}
                      className="transition-colors hover:bg-line/[0.04]"
                    >
                      <td className={adminTd}>
                        <div className="flex items-center gap-2">
                          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-accent/10 text-accent-strong">
                            <TicketPercent size={15} aria-hidden="true" />
                          </span>
                          <span className="font-mono text-sm font-semibold text-ink">{coupon.code}</span>
                        </div>
                      </td>
                      <td className={adminTd}>
                        <p className="font-medium text-ink">{couponValueLabel(coupon)}</p>
                        <p className="mt-0.5 max-w-[220px] truncate text-xs text-muted">{coupon.label}</p>
                      </td>
                      <td className={cn(adminTd, 'whitespace-nowrap text-xs text-muted')}>
                        {COUPON_TYPE_LABELS[coupon.type] || coupon.type}
                      </td>
                      <td className={cn(adminTd, 'text-right tabular-nums')}>
                        {coupon.minSubtotal > 0 ? formatPrice(coupon.minSubtotal) : '—'}
                      </td>
                      <td className={cn(adminTd, 'text-right tabular-nums')}>
                        {formatPlainNumber(coupon.usedCount)}
                        {coupon.usageLimit != null ? ` / ${formatPlainNumber(coupon.usageLimit)}` : ''}
                      </td>
                      <td className={adminTd}>
                        <StatusPill tone={coupon.active ? 'positive' : 'neutral'}>
                          {coupon.active ? 'Active' : 'Paused'}
                        </StatusPill>
                      </td>
                      <td className={cn(adminTd, 'whitespace-nowrap text-xs text-muted')}>
                        {coupon.expiresAt ? formatDateTime(coupon.expiresAt) : 'No expiry'}
                      </td>
                      <td className={cn(adminTd, 'text-right')}>
                        <div className="flex justify-end gap-1.5">
                          <AdminButton
                            variant="secondary"
                            size="sm"
                            icon={Pencil}
                            aria-label={`Edit coupon ${coupon.code}`}
                            onClick={() => openEdit(coupon)}
                          >
                            Edit
                          </AdminButton>
                          <AdminButton
                            variant="danger-soft"
                            size="sm"
                            icon={Trash2}
                            aria-label={`Delete coupon ${coupon.code}`}
                            onClick={() => setPendingDelete(coupon)}
                          >
                            Delete
                          </AdminButton>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </AdminCard>

      <AdminModal
        open={formOpen}
        onClose={closeForm}
        title={editingId ? 'Edit coupon' : 'New coupon'}
        description="Codes are matched case-insensitively at checkout. Leave dates blank for an always-on offer."
        size="lg"
        footer={
          <>
            <AdminButton variant="secondary" onClick={closeForm} disabled={saving}>
              Cancel
            </AdminButton>
            <AdminButton type="submit" form="coupon-form" loading={saving}>
              {editingId ? 'Save coupon' : 'Create coupon'}
            </AdminButton>
          </>
        }
      >
        <form id="coupon-form" onSubmit={handleSave} className="space-y-4" noValidate>
          <FormAlert>{formError}</FormAlert>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Code" htmlFor="coupon-code" hint="Letters, digits, - and _ only.">
              <input
                id="coupon-code"
                type="text"
                value={form.code}
                onChange={(event) => updateField('code', event.target.value)}
                placeholder="FESTIVE15"
                className={cn(adminInput, 'font-mono uppercase')}
                autoComplete="off"
                required
              />
            </Field>
            <Field label="Label" htmlFor="coupon-label">
              <input
                id="coupon-label"
                type="text"
                value={form.label}
                onChange={(event) => updateField('label', event.target.value)}
                placeholder="15% off festive picks"
                className={adminInput}
                required
              />
            </Field>
            <Field label="Type" htmlFor="coupon-type">
              <select
                id="coupon-type"
                value={form.type}
                onChange={(event) => updateField('type', event.target.value)}
                className={adminSelect}
              >
                {COUPON_TYPES.map((type) => (
                  <option key={type.value} value={type.value}>
                    {type.label}
                  </option>
                ))}
              </select>
            </Field>
            <Field label={valueLabel} htmlFor="coupon-value">
              <input
                id="coupon-value"
                type="number"
                min="0"
                step="0.01"
                inputMode="decimal"
                value={form.value}
                onChange={(event) => updateField('value', event.target.value)}
                disabled={valueDisabled}
                className={adminInput}
              />
            </Field>
            <Field label="Minimum subtotal (₹)" htmlFor="coupon-min-subtotal" hint="0 means there is no minimum.">
              <input
                id="coupon-min-subtotal"
                type="number"
                min="0"
                step="0.01"
                inputMode="decimal"
                value={form.minSubtotal}
                onChange={(event) => updateField('minSubtotal', event.target.value)}
                className={adminInput}
              />
            </Field>
            <Field label="Usage limit" htmlFor="coupon-usage-limit" hint="Leave blank for unlimited redemptions.">
              <input
                id="coupon-usage-limit"
                type="number"
                min="1"
                step="1"
                inputMode="numeric"
                value={form.usageLimit}
                onChange={(event) => updateField('usageLimit', event.target.value)}
                placeholder="Unlimited"
                className={adminInput}
              />
            </Field>
            <Field label="Starts at" htmlFor="coupon-starts-at">
              <input
                id="coupon-starts-at"
                type="datetime-local"
                value={form.startsAt}
                onChange={(event) => updateField('startsAt', event.target.value)}
                className={adminInput}
              />
            </Field>
            <Field label="Expires at" htmlFor="coupon-expires-at">
              <input
                id="coupon-expires-at"
                type="datetime-local"
                value={form.expiresAt}
                onChange={(event) => updateField('expiresAt', event.target.value)}
                className={adminInput}
              />
            </Field>
          </div>
          <label htmlFor="coupon-active" className="inline-flex items-center gap-2 text-sm text-ink">
            <input
              id="coupon-active"
              type="checkbox"
              checked={form.active}
              onChange={(event) => updateField('active', event.target.checked)}
              className={adminCheckbox}
            />
            Active — customers can redeem this code
          </label>
        </form>
      </AdminModal>

      <AdminConfirm
        open={Boolean(pendingDelete)}
        title={`Delete coupon ${pendingDelete?.code || ''}?`}
        description="Customers will no longer be able to redeem this code. Orders that already used it keep their discount."
        confirmLabel="Delete coupon"
        loading={deleting}
        onConfirm={confirmDelete}
        onClose={() => setPendingDelete(null)}
      />
    </div>
  )
}

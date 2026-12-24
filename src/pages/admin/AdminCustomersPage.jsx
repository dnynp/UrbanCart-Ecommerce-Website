import { useState } from 'react'
import { Eye, RotateCcw, Search, X } from 'lucide-react'
import {
  AdminButton,
  AdminCard,
  AdminModal,
  AdminPagination,
  EmptyRow,
  ErrorState,
  LoadingState,
  PageHeader,
  StatusPill,
} from '@/components/admin/AdminUi'
import { useAdminResource } from '@/hooks/useAdminResource'
import { toast } from '@/context/toastStore'
import { fetchCustomers, updateCustomerStatus } from '@/services/adminService'
import {
  CUSTOMER_ROLES,
  CUSTOMER_STATUSES,
  formatDateTime,
  formatPlainNumber,
  statusLabel,
  statusTone,
} from '@/utils/admin'
import {
  adminFilterBar,
  adminInput,
  adminLabel,
  adminSelect,
  adminTd,
  adminTh,
} from '@/utils/adminStyles'
import { formatPrice, initials } from '@/utils/format'
import { cn } from '@/utils/cn'
import { useDocumentMeta } from '@/hooks/useDocumentMeta'

const PAGE_SIZE = 10

function DetailItem({ label, children }) {
  return (
    <div>
      <dt className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted">{label}</dt>
      <dd className="mt-1 text-sm leading-6 text-ink">{children}</dd>
    </div>
  )
}

export default function AdminCustomersPage() {
  useDocumentMeta({
    title: 'Admin customers',
    description: 'Search UrbanCart customers and manage their account status.',
  })

  const [searchInput, setSearchInput] = useState('')
  const [roleInput, setRoleInput] = useState('')
  const [statusInput, setStatusInput] = useState('')
  const [applied, setApplied] = useState({ search: '', role: '', status: '' })
  const [page, setPage] = useState(0)
  const listResource = useAdminResource(
    `customers:${applied.search}:${applied.role}:${applied.status}:${page}`,
    () => fetchCustomers({ ...applied, page, size: PAGE_SIZE })
  )
  const list = { loading: listResource.loading, error: listResource.error, data: listResource.data }
  const reload = listResource.reload
  const [updatingId, setUpdatingId] = useState(null)
  const [selected, setSelected] = useState(null)

  const applyFilters = (event) => {
    event.preventDefault()
    setPage(0)
    const next = { search: searchInput.trim(), role: roleInput, status: statusInput }
    if (next.search === applied.search && next.role === applied.role && next.status === applied.status) {
      reload()
    } else {
      setApplied(next)
    }
  }

  const resetFilters = () => {
    setSearchInput('')
    setRoleInput('')
    setStatusInput('')
    setPage(0)
    setApplied({ search: '', role: '', status: '' })
  }

  const handleStatusChange = async (customer, nextStatus) => {
    if (nextStatus === customer.status) return
    setUpdatingId(customer.id)
    try {
      const updated = await updateCustomerStatus(customer.id, nextStatus)
      toast.success('Customer updated', `${updated.email} is now ${statusLabel(updated.status).toLowerCase()}.`)
      setSelected((current) => (current && current.id === updated.id ? updated : current))
    } catch (error) {
      toast.error('Customer not updated', error.message || 'Please try again.')
    } finally {
      setUpdatingId(null)
      reload()
    }
  }

  const hasFilters = Boolean(applied.search || applied.role || applied.status)
  const rows = list.data?.data || []
  const meta = list.data?.meta

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Store operations"
        title="Customers"
        description="Find shoppers, review their account history and enable, disable or lock access. Administrator accounts stay active."
      />

      <form className={adminFilterBar} onSubmit={applyFilters} role="search" aria-label="Filter customers">
        <div className="min-w-0 flex-1">
          <label htmlFor="customers-search" className={adminLabel}>
            Search customers
          </label>
          <div className="relative">
            <Search
              size={15}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted"
              aria-hidden="true"
            />
            <input
              id="customers-search"
              type="search"
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder="Name, email or phone"
              className={cn(adminInput, 'pl-9')}
            />
          </div>
        </div>
        <div className="sm:w-40">
          <label htmlFor="customers-role" className={adminLabel}>
            Role
          </label>
          <select
            id="customers-role"
            value={roleInput}
            onChange={(event) => setRoleInput(event.target.value)}
            className={adminSelect}
          >
            <option value="">All roles</option>
            {CUSTOMER_ROLES.map((role) => (
              <option key={role} value={role}>
                {statusLabel(role)}
              </option>
            ))}
          </select>
        </div>
        <div className="sm:w-44">
          <label htmlFor="customers-status" className={adminLabel}>
            Status
          </label>
          <select
            id="customers-status"
            value={statusInput}
            onChange={(event) => setStatusInput(event.target.value)}
            className={adminSelect}
          >
            <option value="">All statuses</option>
            {CUSTOMER_STATUSES.map((status) => (
              <option key={status} value={status}>
                {statusLabel(status)}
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
        {list.loading && !list.data && <LoadingState label="Loading customers…" />}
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
                {rows.length === 1 ? 'account' : 'accounts'}
              </p>
              {list.loading && <span className="text-xs text-muted">Updating…</span>}
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[940px] border-collapse text-left">
                <thead className="border-b border-line/10 bg-bg/40">
                  <tr>
                    <th scope="col" className={adminTh}>Customer</th>
                    <th scope="col" className={adminTh}>Phone</th>
                    <th scope="col" className={adminTh}>Role</th>
                    <th scope="col" className={cn(adminTh, 'text-right')}>Orders</th>
                    <th scope="col" className={cn(adminTh, 'text-right')}>Total spent</th>
                    <th scope="col" className={adminTh}>Joined</th>
                    <th scope="col" className={adminTh}>Status</th>
                    <th scope="col" className={cn(adminTh, 'text-right')}>Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line/10">
                  {!list.loading && rows.length === 0 && (
                    <EmptyRow colSpan={8}>No customers match these filters. Try a different search.</EmptyRow>
                  )}
                  {rows.map((customer) => {
                    const isAdminRole = customer.role === 'ADMIN'
                    return (
                      <tr
                        key={customer.id}
                        data-customer-email={customer.email}
                        className="transition-colors hover:bg-line/[0.04]"
                      >
                        <td className={adminTd}>
                          <div className="flex items-center gap-3">
                            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-raised text-[11px] font-semibold text-ink">
                              {initials(customer.fullName || customer.firstName || customer.email) || '?'}
                            </span>
                            <div className="min-w-0">
                              <p className="max-w-[200px] truncate font-semibold text-ink">
                                {customer.fullName || `${customer.firstName || ''} ${customer.lastName || ''}`.trim()}
                              </p>
                              <p className="max-w-[220px] truncate text-xs text-muted">{customer.email}</p>
                            </div>
                          </div>
                        </td>
                        <td className={cn(adminTd, 'whitespace-nowrap text-xs text-muted')}>
                          {customer.phone || '—'}
                        </td>
                        <td className={adminTd}>
                          <StatusPill tone={isAdminRole ? 'info' : 'neutral'}>
                            {statusLabel(customer.role)}
                          </StatusPill>
                        </td>
                        <td className={cn(adminTd, 'text-right tabular-nums')}>
                          {formatPlainNumber(customer.orderCount)}
                        </td>
                        <td className={cn(adminTd, 'text-right font-semibold tabular-nums')}>
                          {formatPrice(customer.totalSpent)}
                        </td>
                        <td className={cn(adminTd, 'whitespace-nowrap text-xs text-muted')}>
                          {formatDateTime(customer.createdAt).split(',')[0]}
                        </td>
                        <td className={adminTd}>
                          <label htmlFor={`customer-status-${customer.id}`} className="sr-only">
                            Status for {customer.email}
                          </label>
                          <select
                            id={`customer-status-${customer.id}`}
                            aria-label={`Status for ${customer.email}`}
                            value={customer.status}
                            disabled={updatingId === customer.id || isAdminRole}
                            title={isAdminRole ? 'Administrator accounts stay active.' : undefined}
                            onChange={(event) => handleStatusChange(customer, event.target.value)}
                            className={cn(adminSelect, 'h-9 w-[128px] py-0 text-xs font-semibold')}
                          >
                            {CUSTOMER_STATUSES.map((status) => (
                              <option key={status} value={status}>
                                {statusLabel(status)}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className={cn(adminTd, 'text-right')}>
                          <AdminButton
                            variant="secondary"
                            size="sm"
                            icon={Eye}
                            aria-label={`View ${customer.email}`}
                            onClick={() => setSelected(customer)}
                          >
                            View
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
                label="Customers pagination"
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
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected ? selected.fullName || selected.email : 'Customer'}
        description={selected?.email}
        size="md"
        footer={
          <AdminButton variant="secondary" icon={X} onClick={() => setSelected(null)}>
            Close
          </AdminButton>
        }
      >
        {selected && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center gap-2">
              <StatusPill tone={selected.role === 'ADMIN' ? 'info' : 'neutral'}>
                {statusLabel(selected.role)}
              </StatusPill>
              <StatusPill tone={statusTone(selected.status)}>{statusLabel(selected.status)}</StatusPill>
              <StatusPill tone={selected.emailVerified ? 'positive' : 'warning'}>
                {selected.emailVerified ? 'Email verified' : 'Email not verified'}
              </StatusPill>
            </div>

            <dl className="grid gap-4 rounded-xl border border-line/10 bg-bg p-4 sm:grid-cols-2">
              <DetailItem label="Phone">{selected.phone || 'Not shared'}</DetailItem>
              <DetailItem label="Joined">{formatDateTime(selected.createdAt)}</DetailItem>
              <DetailItem label="Orders">
                {formatPlainNumber(selected.orderCount)} · {formatPrice(selected.totalSpent)} spent
              </DetailItem>
              <DetailItem label="Last sign-in">
                {selected.lastLoginAt ? formatDateTime(selected.lastLoginAt) : 'Never'}
              </DetailItem>
              <DetailItem label="Failed sign-in attempts">
                {formatPlainNumber(selected.failedLoginCount)}
              </DetailItem>
              <DetailItem label="Locked until">
                {selected.lockedUntil ? formatDateTime(selected.lockedUntil) : 'Not locked'}
              </DetailItem>
              {selected.address && (
                <div className="sm:col-span-2">
                  <dt className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted">Address on file</dt>
                  <dd className="mt-1 text-sm leading-6 text-ink">
                    {[
                      selected.address.line1,
                      selected.address.line2,
                      selected.address.city,
                      selected.address.state,
                      selected.address.postalCode,
                    ]
                      .filter(Boolean)
                      .join(', ')}
                  </dd>
                </div>
              )}
            </dl>

            {selected.role === 'ADMIN' ? (
              <p className="text-xs leading-5 text-muted">
                Administrator accounts cannot be disabled from the admin console.
              </p>
            ) : (
              <p className="text-xs leading-5 text-muted">
                Change this customer&apos;s status from the select in the customers table. Disabled and locked
                accounts cannot sign in until they are set back to active.
              </p>
            )}
          </div>
        )}
      </AdminModal>
    </div>
  )
}

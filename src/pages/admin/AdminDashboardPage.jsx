import { Link } from 'react-router-dom'
import {
  AlertTriangle,
  ArrowUpRight,
  Boxes,
  IndianRupee,
  Package,
  RefreshCw,
  ShoppingBag,
  Star,
  Users,
} from 'lucide-react'
import {
  AdminButton,
  AdminCard,
  CardHeader,
  EmptyRow,
  ErrorState,
  LoadingState,
  PageHeader,
  StatusPill,
} from '@/components/admin/AdminUi'
import { useAdminResource } from '@/hooks/useAdminResource'
import { useAuthStore } from '@/context/authStore'
import { fetchDashboard } from '@/services/adminService'
import { formatDateTime, formatPlainNumber, orderStatusLabel, statusTone } from '@/utils/admin'
import { adminTd, adminTh } from '@/utils/adminStyles'
import { formatPrice } from '@/utils/format'
import { cn } from '@/utils/cn'
import { useDocumentMeta } from '@/hooks/useDocumentMeta'

const BAR_COLORS = {
  positive: 'bg-accent',
  info: 'bg-sky-500',
  warning: 'bg-amber-500',
  danger: 'bg-red-500',
  neutral: 'bg-line/40',
}

function greetingForNow() {
  const hour = new Date().getHours()
  if (hour < 12) return 'Good morning'
  if (hour < 17) return 'Good afternoon'
  return 'Good evening'
}

function StatTile({ label, value, hint, icon: Icon }) {
  return (
    <AdminCard className="p-5">
      <div className="flex items-start justify-between gap-3">
        <p className="text-xs font-semibold text-muted">{label}</p>
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-accent/10 text-accent-strong">
          <Icon size={17} aria-hidden="true" />
        </span>
      </div>
      <p className="mt-3 font-display text-2xl font-semibold leading-none tracking-tight text-ink sm:text-[28px]">
        {value}
      </p>
      <p className="mt-2 text-xs text-muted">{hint}</p>
    </AdminCard>
  )
}

export default function AdminDashboardPage() {
  useDocumentMeta({
    title: 'Admin dashboard',
    description: 'UrbanCart store operations overview: revenue, orders, inventory and reviews.',
  })

  const user = useAuthStore((state) => state.user)
  const { loading, error, data, reload } = useAdminResource('dashboard', fetchDashboard)
  const firstName = user?.name?.split(/\s+/)[0]
  const statusMax = data
    ? Math.max(1, ...data.ordersByStatus.map((entry) => entry.count))
    : 1

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Overview"
        title="Dashboard"
        description={`${greetingForNow()}${firstName ? `, ${firstName}` : ''}. A live snapshot of UrbanCart sales, catalogue and fulfilment.`}
        actions={
          <AdminButton variant="secondary" icon={RefreshCw} onClick={reload} loading={loading && !!data}>
            Refresh
          </AdminButton>
        }
      />

      {loading && !data && <LoadingState label="Loading dashboard…" />}
      {error && !data && <ErrorState message={error} onRetry={reload} />}

      {data && (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatTile
              label="Total revenue"
              value={formatPrice(data.totalRevenue)}
              hint="Paid, processing, shipped & delivered orders"
              icon={IndianRupee}
            />
            <StatTile
              label="Orders"
              value={formatPlainNumber(data.totalOrders)}
              hint="All orders across every status"
              icon={ShoppingBag}
            />
            <StatTile
              label="Active customers"
              value={formatPlainNumber(data.totalCustomers)}
              hint="Enabled customer accounts"
              icon={Users}
            />
            <StatTile
              label="Live products"
              value={formatPlainNumber(data.totalProducts)}
              hint="Active in the storefront catalogue"
              icon={Package}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Link
              to="/admin/inventory?lowStock=1"
              className="group flex items-center justify-between gap-3 rounded-2xl border border-line/10 bg-surface p-4 transition-colors hover:border-accent/40"
            >
              <div className="flex items-center gap-3">
                <span
                  className={cn(
                    'grid h-10 w-10 shrink-0 place-items-center rounded-lg',
                    data.lowStockItems > 0
                      ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                      : 'bg-accent/10 text-accent-strong'
                  )}
                >
                  {data.lowStockItems > 0 ? (
                    <AlertTriangle size={18} aria-hidden="true" />
                  ) : (
                    <Boxes size={18} aria-hidden="true" />
                  )}
                </span>
                <div>
                  <p className="text-sm font-semibold text-ink">Low stock items</p>
                  <p className="text-xs text-muted">Variants at or below 10 available units</p>
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="font-display text-xl font-semibold tabular-nums">{data.lowStockItems}</span>
                <ArrowUpRight size={15} className="text-muted transition-colors group-hover:text-accent-strong" aria-hidden="true" />
              </div>
            </Link>

            <Link
              to="/admin/reviews?status=PENDING"
              className="group flex items-center justify-between gap-3 rounded-2xl border border-line/10 bg-surface p-4 transition-colors hover:border-accent/40"
            >
              <div className="flex items-center gap-3">
                <span
                  className={cn(
                    'grid h-10 w-10 shrink-0 place-items-center rounded-lg',
                    data.pendingReviews > 0
                      ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                      : 'bg-accent/10 text-accent-strong'
                  )}
                >
                  <Star size={18} aria-hidden="true" />
                </span>
                <div>
                  <p className="text-sm font-semibold text-ink">Reviews awaiting moderation</p>
                  <p className="text-xs text-muted">Approve or reject customer feedback</p>
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="font-display text-xl font-semibold tabular-nums">{data.pendingReviews}</span>
                <ArrowUpRight size={15} className="text-muted transition-colors group-hover:text-accent-strong" aria-hidden="true" />
              </div>
            </Link>
          </div>

          <div className="grid items-start gap-6 xl:grid-cols-[1.25fr_0.75fr]">
            <AdminCard className="overflow-hidden">
              <CardHeader
                title="Recent orders"
                description="The five newest orders placed in the store"
                action={
                  <Link
                    to="/admin/orders"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-accent-strong transition-colors hover:text-ink"
                  >
                    View all orders
                    <ArrowUpRight size={13} aria-hidden="true" />
                  </Link>
                }
              />
              <div className="overflow-x-auto">
                <table className="w-full min-w-[540px] border-collapse text-left">
                  <thead className="border-b border-line/10 bg-bg/40">
                    <tr>
                      <th scope="col" className={adminTh}>Order</th>
                      <th scope="col" className={adminTh}>Status</th>
                      <th scope="col" className={adminTh}>Items</th>
                      <th scope="col" className={cn(adminTh, 'text-right')}>Total</th>
                      <th scope="col" className={adminTh}>Placed</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line/10">
                    {data.recentOrders.length === 0 && (
                      <EmptyRow colSpan={5}>No orders have been placed yet.</EmptyRow>
                    )}
                    {data.recentOrders.map((order) => (
                      <tr key={order.id} className="transition-colors hover:bg-line/[0.04]">
                        <td className={adminTd}>
                          <Link
                            to={`/admin/orders?search=${encodeURIComponent(order.orderNumber)}`}
                            className="font-semibold text-ink underline-offset-4 hover:text-accent-strong hover:underline"
                          >
                            {order.orderNumber}
                          </Link>
                          <p className="mt-0.5 max-w-[180px] truncate text-xs text-muted">
                            {order.firstItemName || '—'}
                          </p>
                        </td>
                        <td className={adminTd}>
                          <StatusPill tone={statusTone(order.status)}>{orderStatusLabel(order.status)}</StatusPill>
                        </td>
                        <td className={cn(adminTd, 'tabular-nums text-muted')}>{order.itemCount}</td>
                        <td className={cn(adminTd, 'text-right font-semibold tabular-nums')}>
                          {formatPrice(order.total)}
                        </td>
                        <td className={cn(adminTd, 'whitespace-nowrap text-xs text-muted')}>
                          {formatDateTime(order.placedAt).split(',')[0]}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </AdminCard>

            <div className="space-y-6">
              <AdminCard className="overflow-hidden">
                <CardHeader title="Orders by status" description="Where every order stands right now" />
                <ul className="space-y-3 px-4 py-4 sm:px-5">
                  {data.ordersByStatus.map((entry) => (
                    <li key={entry.status}>
                      <div className="mb-1 flex items-center justify-between gap-2 text-sm">
                        <span className="text-ink">{orderStatusLabel(entry.status)}</span>
                        <span className="font-semibold tabular-nums text-muted">{entry.count}</span>
                      </div>
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-raised">
                        <div
                          className={cn('h-full rounded-full', BAR_COLORS[statusTone(entry.status)])}
                          style={{ width: `${Math.round((entry.count / statusMax) * 100)}%` }}
                        />
                      </div>
                    </li>
                  ))}
                </ul>
              </AdminCard>

              <AdminCard className="overflow-hidden">
                <CardHeader title="Top products" description="Units sold in revenue-bearing orders" />
                {data.topProducts.length === 0 ? (
                  <p className="px-5 py-6 text-sm text-muted">No product sales yet.</p>
                ) : (
                  <ol className="divide-y divide-line/10">
                    {data.topProducts.map((product, index) => (
                      <li key={product.name} className="flex items-center justify-between gap-3 px-4 py-3 sm:px-5">
                        <span className="flex min-w-0 items-center gap-3">
                          <span className="grid h-6 w-6 shrink-0 place-items-center rounded-md bg-raised text-[11px] font-semibold text-muted">
                            {index + 1}
                          </span>
                          <span className="truncate text-sm text-ink">{product.name}</span>
                        </span>
                        <span className="shrink-0 text-xs font-semibold tabular-nums text-muted">
                          {formatPlainNumber(product.unitsSold)} sold
                        </span>
                      </li>
                    ))}
                  </ol>
                )}
              </AdminCard>

              <AdminCard className="p-4 sm:p-5">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-ink">Catalogue</p>
                    <p className="mt-1 text-xs text-muted">
                      {formatPlainNumber(data.catalog?.categories ?? 0)} categories ·{' '}
                      {formatPlainNumber(data.catalog?.brands ?? 0)} brands
                    </p>
                  </div>
                  <Link
                    to="/admin/catalog"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-accent-strong transition-colors hover:text-ink"
                  >
                    Manage
                    <ArrowUpRight size={13} aria-hidden="true" />
                  </Link>
                </div>
              </AdminCard>
            </div>
          </div>

          <p className="text-xs text-muted">Last refreshed {formatDateTime(data.generatedAt)}.</p>
        </>
      )}
    </div>
  )
}

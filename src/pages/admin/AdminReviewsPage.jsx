import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Check, Star, X } from 'lucide-react'
import {
  AdminButton,
  AdminCard,
  AdminPagination,
  EmptyRow,
  ErrorState,
  LoadingState,
  PageHeader,
  StatusPill,
} from '@/components/admin/AdminUi'
import { useAdminResource } from '@/hooks/useAdminResource'
import { toast } from '@/context/toastStore'
import { fetchReviews, moderateReview } from '@/services/adminService'
import { REVIEW_STATUSES, formatDateTime, formatPlainNumber, statusLabel, statusTone } from '@/utils/admin'
import { adminTd, adminTh } from '@/utils/adminStyles'
import { cn } from '@/utils/cn'
import { useDocumentMeta } from '@/hooks/useDocumentMeta'

const PAGE_SIZE = 10

const FILTERS = [
  { value: '', label: 'All reviews' },
  { value: 'PENDING', label: 'Pending' },
  { value: 'APPROVED', label: 'Approved' },
  { value: 'REJECTED', label: 'Rejected' },
]

function StarRating({ rating }) {
  const value = Math.max(0, Math.min(5, Number(rating) || 0))
  return (
    <span className="inline-flex items-center gap-0.5" role="img" aria-label={`${value} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          size={13}
          aria-hidden="true"
          className={star <= value ? 'fill-amber-400 text-amber-500' : 'text-line/40'}
        />
      ))}
    </span>
  )
}

export default function AdminReviewsPage() {
  useDocumentMeta({
    title: 'Admin reviews',
    description: 'Moderate customer reviews submitted for UrbanCart products.',
  })

  const [searchParams] = useSearchParams()
  const initialStatus = REVIEW_STATUSES.includes(searchParams.get('status'))
    ? searchParams.get('status')
    : ''
  const [status, setStatus] = useState(initialStatus)
  const [page, setPage] = useState(0)
  const listResource = useAdminResource(
    `reviews:${status}:${page}`,
    () => fetchReviews({ status, page, size: PAGE_SIZE })
  )
  const list = { loading: listResource.loading, error: listResource.error, data: listResource.data }
  const reload = listResource.reload
  const [moderatingId, setModeratingId] = useState(null)

  const changeFilter = (nextStatus) => {
    if (nextStatus === status) return
    setPage(0)
    setStatus(nextStatus)
  }

  const handleModerate = async (review, nextStatus) => {
    setModeratingId(review.id)
    try {
      await moderateReview(review.id, nextStatus)
      toast.success(
        nextStatus === 'APPROVED' ? 'Review approved' : 'Review rejected',
        nextStatus === 'APPROVED'
          ? `"${review.title}" is now published on the product page.`
          : `"${review.title}" is hidden from the storefront.`
      )
    } catch (error) {
      toast.error('Review not updated', error.message || 'Please try again.')
    } finally {
      setModeratingId(null)
      reload()
    }
  }

  const rows = list.data?.data || []
  const meta = list.data?.meta

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Store operations"
        title="Reviews"
        description="Read customer feedback and decide what gets published on product pages."
      />

      <div
        role="group"
        aria-label="Filter reviews by status"
        className="inline-flex flex-wrap gap-1 rounded-xl border border-line/10 bg-surface p-1"
      >
        {FILTERS.map((filter) => (
          <button
            key={filter.value || 'all'}
            type="button"
            aria-pressed={status === filter.value}
            onClick={() => changeFilter(filter.value)}
            className={cn(
              'rounded-lg px-3.5 py-1.5 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent',
              status === filter.value
                ? 'bg-accent text-accent-ink'
                : 'text-muted hover:bg-line/[0.08] hover:text-ink'
            )}
          >
            {filter.label}
          </button>
        ))}
      </div>

      <AdminCard className="overflow-hidden">
        {list.loading && !list.data && <LoadingState label="Loading reviews…" />}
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
                {rows.length === 1 ? 'review' : 'reviews'}
              </p>
              {list.loading && <span className="text-xs text-muted">Updating…</span>}
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[880px] border-collapse text-left">
                <thead className="border-b border-line/10 bg-bg/40">
                  <tr>
                    <th scope="col" className={adminTh}>Review</th>
                    <th scope="col" className={adminTh}>Rating</th>
                    <th scope="col" className={adminTh}>Status</th>
                    <th scope="col" className={adminTh}>Submitted</th>
                    <th scope="col" className={cn(adminTh, 'text-right')}>Moderation</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line/10">
                  {!list.loading && rows.length === 0 && (
                    <EmptyRow colSpan={5}>
                      {status === 'PENDING'
                        ? 'All caught up — there are no reviews waiting for moderation.'
                        : 'No reviews match this filter.'}
                    </EmptyRow>
                  )}
                  {rows.map((review) => {
                    const busy = moderatingId === review.id
                    const canApprove = review.status !== 'APPROVED'
                    const canReject = review.status !== 'REJECTED'
                    return (
                      <tr
                        key={review.id}
                        data-review-title={review.title}
                        data-review-status={review.status}
                        className="align-top transition-colors hover:bg-line/[0.04]"
                      >
                        <td className={cn(adminTd, 'max-w-xl')}>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-sm font-semibold text-ink">{review.authorName}</span>
                            {review.verifiedPurchase && (
                              <StatusPill tone="positive">Verified purchase</StatusPill>
                            )}
                            <span className="font-mono text-[11px] text-muted">
                              {String(review.productId || '').slice(0, 12)}
                            </span>
                          </div>
                          <p className="mt-1 text-sm font-semibold text-ink">{review.title}</p>
                          <p className="mt-1 line-clamp-2 max-w-xl text-xs leading-5 text-muted">{review.body}</p>
                        </td>
                        <td className={cn(adminTd, 'whitespace-nowrap')}>
                          <StarRating rating={review.rating} />
                          <p className="mt-1 text-xs tabular-nums text-muted">{review.rating}/5</p>
                        </td>
                        <td className={adminTd}>
                          <StatusPill tone={statusTone(review.status)}>{statusLabel(review.status)}</StatusPill>
                        </td>
                        <td className={cn(adminTd, 'whitespace-nowrap text-xs text-muted')}>
                          {formatDateTime(review.createdAt)}
                        </td>
                        <td className={cn(adminTd, 'text-right')}>
                          <div className="flex justify-end gap-1.5">
                            {canApprove && (
                              <AdminButton
                                variant={review.status === 'PENDING' ? 'primary' : 'secondary'}
                                size="sm"
                                icon={Check}
                                loading={busy}
                                aria-label={`Approve review: ${review.title}`}
                                onClick={() => handleModerate(review, 'APPROVED')}
                              >
                                Approve
                              </AdminButton>
                            )}
                            {canReject && (
                              <AdminButton
                                variant="danger-soft"
                                size="sm"
                                icon={X}
                                loading={busy}
                                aria-label={`Reject review: ${review.title}`}
                                onClick={() => handleModerate(review, 'REJECTED')}
                              >
                                Reject
                              </AdminButton>
                            )}
                            {!canApprove && !canReject && <span className="text-xs text-muted">No action</span>}
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
            {meta && (
              <AdminPagination
                label="Reviews pagination"
                page={meta.page}
                totalPages={meta.totalPages}
                totalElements={meta.totalElements}
                onChange={setPage}
              />
            )}
          </>
        )}
      </AdminCard>

      <p className="text-xs leading-5 text-muted">
        Approved reviews appear on the matching product page with the reviewer&apos;s display name and star rating.
        Rejected reviews stay hidden and can be approved again later.
      </p>
    </div>
  )
}

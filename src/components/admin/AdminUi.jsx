import { useId } from 'react'
import { createPortal } from 'react-dom'
import { AlertTriangle, ChevronLeft, ChevronRight, Loader2, RefreshCw, X } from 'lucide-react'
import { cn } from '@/utils/cn'
import { useFocusTrap } from '@/hooks/useFocusTrap'
import { useLockBodyScroll } from '@/hooks/useLockBodyScroll'
import { formatPlainNumber } from '@/utils/admin'

/* ---------------------------------------------------------------- buttons */

const BUTTON_BASE =
  'inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-lg font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg disabled:cursor-not-allowed disabled:opacity-50'

const BUTTON_VARIANTS = {
  primary: 'bg-accent text-accent-ink hover:bg-accent-strong',
  secondary: 'border border-line/15 bg-raised text-ink hover:bg-line/10',
  ghost: 'text-muted hover:bg-line/[0.08] hover:text-ink',
  danger: 'bg-red-600 text-white hover:bg-red-700',
  'danger-soft': 'bg-red-500/10 text-red-700 hover:bg-red-500/15 dark:text-red-300',
}

const BUTTON_SIZES = {
  sm: 'h-8 px-3 text-xs',
  md: 'h-9 px-4 text-sm',
  lg: 'h-10 px-5 text-sm',
  icon: 'h-9 w-9',
  'icon-sm': 'h-8 w-8',
}

export function AdminButton({
  children,
  variant = 'primary',
  size = 'md',
  loading = false,
  icon: Icon,
  className,
  type = 'button',
  disabled,
  ...props
}) {
  return (
    <button
      type={type}
      className={cn(BUTTON_BASE, BUTTON_VARIANTS[variant] || BUTTON_VARIANTS.primary, BUTTON_SIZES[size] || BUTTON_SIZES.md, className)}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...props}
    >
      {loading ? (
        <Loader2 size={15} className="animate-spin" aria-hidden="true" />
      ) : (
        Icon && <Icon size={15} aria-hidden="true" />
      )}
      {children}
    </button>
  )
}

/* ------------------------------------------------------------------ status */

const PILL_TONES = {
  positive: 'bg-accent/15 text-accent-strong ring-accent/30',
  info: 'bg-sky-500/10 text-sky-700 ring-sky-500/25 dark:text-sky-300',
  warning: 'bg-amber-500/15 text-amber-800 ring-amber-500/30 dark:text-amber-300',
  danger: 'bg-red-500/10 text-red-700 ring-red-500/25 dark:text-red-300',
  neutral: 'bg-raised text-muted ring-line/15',
}

export function StatusPill({ tone = 'neutral', children, className }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 whitespace-nowrap rounded-md px-2 py-0.5 text-[11px] font-semibold leading-5 ring-1 ring-inset',
        PILL_TONES[tone] || PILL_TONES.neutral,
        className
      )}
    >
      {children}
    </span>
  )
}

/* ------------------------------------------------------------------ layout */

export function PageHeader({ eyebrow, title, description, actions }) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        {eyebrow && (
          <p className="mb-1 text-xs font-semibold uppercase tracking-[0.12em] text-accent-strong">
            {eyebrow}
          </p>
        )}
        <h1 className="text-2xl font-semibold leading-tight sm:text-3xl">{title}</h1>
        {description && <p className="mt-1.5 max-w-2xl text-sm leading-6 text-muted">{description}</p>}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
    </div>
  )
}

export function AdminCard({ as: Tag = 'section', className, children, ...props }) {
  return (
    <Tag className={cn('rounded-2xl border border-line/10 bg-surface', className)} {...props}>
      {children}
    </Tag>
  )
}

export function CardHeader({ title, description, action }) {
  return (
    <div className="flex items-start justify-between gap-3 border-b border-line/10 px-4 py-3.5 sm:px-5">
      <div className="min-w-0">
        <h2 className="text-sm font-semibold text-ink">{title}</h2>
        {description && <p className="mt-0.5 text-xs text-muted">{description}</p>}
      </div>
      {action}
    </div>
  )
}

export function Field({ label, htmlFor, error, hint, children, className }) {
  return (
    <div className={className}>
      {label && (
        <label htmlFor={htmlFor} className="mb-1.5 block text-xs font-semibold text-muted">
          {label}
        </label>
      )}
      {children}
      {hint && !error && <p className="mt-1 text-xs text-muted">{hint}</p>}
      {error && (
        <p className="mt-1 text-xs font-medium text-red-600 dark:text-red-400" role="alert">
          {error}
        </p>
      )}
    </div>
  )
}

export function FormAlert({ children }) {
  if (!children) return null
  return (
    <div
      role="alert"
      className="flex items-start gap-2 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2.5 text-sm text-red-700 dark:text-red-300"
    >
      <AlertTriangle size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
      <span>{children}</span>
    </div>
  )
}

/* ------------------------------------------------------------------ states */

export function LoadingState({ label = 'Loading…' }) {
  return (
    <div role="status" className="flex items-center justify-center gap-2 px-4 py-16 text-sm text-muted">
      <Loader2 size={18} className="animate-spin" aria-hidden="true" />
      {label}
    </div>
  )
}

export function ErrorState({ message, onRetry }) {
  return (
    <div
      role="alert"
      className="flex flex-col items-center gap-3 rounded-2xl border border-red-500/25 bg-red-500/[0.06] px-6 py-12 text-center"
    >
      <span className="grid h-11 w-11 place-items-center rounded-xl bg-red-500/10 text-red-600 dark:text-red-300">
        <AlertTriangle size={20} aria-hidden="true" />
      </span>
      <div>
        <p className="text-sm font-semibold text-ink">We couldn&apos;t load this view</p>
        <p className="mt-1 max-w-md text-sm text-muted">{message || 'Something went wrong. Please try again.'}</p>
      </div>
      {onRetry && (
        <AdminButton variant="secondary" size="sm" icon={RefreshCw} onClick={onRetry}>
          Try again
        </AdminButton>
      )}
    </div>
  )
}

export function EmptyRow({ colSpan, children }) {
  return (
    <tr>
      <td colSpan={colSpan} className="px-4 py-12 text-center text-sm text-muted">
        {children}
      </td>
    </tr>
  )
}

/* -------------------------------------------------------------- pagination */

export function AdminPagination({ page = 0, totalPages = 1, totalElements, onChange, label = 'Pagination' }) {
  if (totalPages <= 1) return null
  const safeTotalPages = Math.max(1, totalPages)
  const pageSize = totalElements && totalPages ? Math.ceil(totalElements / totalPages) : null
  const from = pageSize ? page * pageSize + 1 : null
  const to = pageSize && totalElements ? Math.min(totalElements, (page + 1) * pageSize) : null
  return (
    <nav
      aria-label={label}
      className="flex flex-col items-center justify-between gap-3 border-t border-line/10 px-4 py-3 sm:flex-row"
    >
      <p className="text-xs text-muted">
        {from != null ? (
          <>
            Showing <span className="font-semibold text-ink">{formatPlainNumber(from)}</span>–
            <span className="font-semibold text-ink">{formatPlainNumber(to)}</span> of{' '}
            <span className="font-semibold text-ink">{formatPlainNumber(totalElements)}</span>
          </>
        ) : (
          <>Page {page + 1} of {safeTotalPages}</>
        )}
      </p>
      <div className="flex items-center gap-2">
        <AdminButton
          variant="secondary"
          size="sm"
          icon={ChevronLeft}
          disabled={page <= 0}
          onClick={() => onChange(page - 1)}
        >
          Previous
        </AdminButton>
        <span className="px-1 text-xs font-medium text-muted">
          Page {page + 1} of {safeTotalPages}
        </span>
        <AdminButton
          variant="secondary"
          size="sm"
          disabled={page + 1 >= safeTotalPages}
          onClick={() => onChange(page + 1)}
        >
          Next
          <ChevronRight size={15} aria-hidden="true" />
        </AdminButton>
      </div>
    </nav>
  )
}

/* ------------------------------------------------------------------- modal */

const MODAL_SIZES = {
  sm: 'sm:max-w-md',
  md: 'sm:max-w-xl',
  lg: 'sm:max-w-3xl',
  xl: 'sm:max-w-5xl',
}

export function AdminModal({
  open,
  onClose,
  title,
  description,
  children,
  footer,
  size = 'md',
  hideClose = false,
}) {
  const titleId = useId()
  const descriptionId = useId()
  const containerRef = useFocusTrap(open, onClose)
  useLockBodyScroll(open)

  if (!open) return null

  return createPortal(
    <div className="fixed inset-0 z-[100] flex items-end justify-center sm:items-center sm:p-6">
      <div className="absolute inset-0 bg-black/70" onClick={onClose} aria-hidden="true" />
      <div
        ref={containerRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={description ? descriptionId : undefined}
        tabIndex={-1}
        className={cn(
          'relative z-10 flex max-h-[92vh] w-full flex-col overflow-hidden rounded-t-2xl border border-line/15 bg-surface shadow-2xl outline-none sm:rounded-2xl',
          MODAL_SIZES[size] || MODAL_SIZES.md
        )}
      >
        <div className="flex items-start justify-between gap-4 border-b border-line/10 px-5 py-4 sm:px-6">
          <div className="min-w-0">
            <h2 id={titleId} className="text-lg font-semibold leading-snug">
              {title}
            </h2>
            {description && (
              <p id={descriptionId} className="mt-1 text-sm leading-6 text-muted">
                {description}
              </p>
            )}
          </div>
          {!hideClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Close dialog"
              className="grid h-8 w-8 shrink-0 place-items-center rounded-lg text-muted transition-colors hover:bg-line/10 hover:text-ink"
            >
              <X size={17} aria-hidden="true" />
            </button>
          )}
        </div>
        <div className="overflow-y-auto px-5 py-4 sm:px-6">{children}</div>
        {footer && (
          <div className="flex flex-col-reverse gap-2 border-t border-line/10 bg-bg/40 px-5 py-4 sm:flex-row sm:justify-end sm:px-6">
            {footer}
          </div>
        )}
      </div>
    </div>,
    document.body
  )
}

export function AdminConfirm({
  open,
  title,
  description,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  tone = 'danger',
  loading = false,
  onConfirm,
  onClose,
}) {
  return (
    <AdminModal
      open={open}
      onClose={loading ? () => {} : onClose}
      title={title}
      size="sm"
      hideClose
      footer={
        <>
          <AdminButton variant="secondary" onClick={onClose} disabled={loading} className="w-full sm:w-auto">
            {cancelLabel}
          </AdminButton>
          <AdminButton
            variant={tone === 'danger' ? 'danger' : 'primary'}
            onClick={onConfirm}
            loading={loading}
            className="w-full sm:w-auto"
          >
            {confirmLabel}
          </AdminButton>
        </>
      }
    >
      <div className="flex gap-3">
        <span
          className={cn(
            'grid h-10 w-10 shrink-0 place-items-center rounded-xl',
            tone === 'danger' ? 'bg-red-500/10 text-red-600 dark:text-red-300' : 'bg-accent/10 text-accent-strong'
          )}
        >
          <AlertTriangle size={18} aria-hidden="true" />
        </span>
        <p className="pt-1 text-sm leading-6 text-muted">{description}</p>
      </div>
    </AdminModal>
  )
}

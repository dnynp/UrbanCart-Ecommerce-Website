/**
 * Solid-surface form and table primitives for the admin panel. Deliberately
 * plain: opaque `bg-bg` inputs on `bg-surface` cards, no backdrop blur.
 */
export const adminInput =
  'w-full rounded-lg border border-line/15 bg-bg px-3 py-2 text-sm text-ink placeholder:text-muted/60 transition focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/25 disabled:cursor-not-allowed disabled:opacity-60'

export const adminSelect = `${adminInput} pr-8`

export const adminTextarea = `${adminInput} min-h-[88px] resize-y leading-6`

export const adminLabel = 'mb-1.5 block text-xs font-semibold text-muted'

export const adminCheckbox =
  'h-4 w-4 rounded border-line/25 bg-bg text-accent accent-[rgb(var(--accent))] focus:ring-2 focus:ring-accent/30'

export const adminTh =
  'whitespace-nowrap px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-[0.08em] text-muted'

export const adminTd = 'px-4 py-3 align-middle text-sm text-ink'

export const adminFilterBar =
  'flex flex-col gap-3 rounded-2xl border border-line/10 bg-surface p-4 sm:flex-row sm:flex-wrap sm:items-end'

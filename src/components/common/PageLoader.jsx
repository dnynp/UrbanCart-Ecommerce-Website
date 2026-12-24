import { Loader2 } from 'lucide-react'

/** Lightweight fallback shown while a lazily loaded route chunk arrives. */
export default function PageLoader() {
  return (
    <div
      className="shell flex min-h-[60vh] flex-col items-center justify-center gap-4 py-20 text-center"
      role="status"
    >
      <Loader2 size={26} className="animate-spin text-accent-strong" aria-hidden="true" />
      <p className="text-sm font-medium text-muted">Loading UrbanCart…</p>
    </div>
  )
}

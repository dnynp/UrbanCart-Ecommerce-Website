import { Sparkles } from 'lucide-react'

export default function AnnouncementBar() {
  return (
    <div className="border-b border-line/[0.08] bg-surface/70">
      <div className="shell flex h-9 items-center justify-center gap-2 text-center text-[11px] font-medium tracking-wide text-muted sm:text-xs">
        <Sparkles size={13} className="hidden text-accent-strong sm:block" aria-hidden="true" />
        <span>
          Complimentary shipping over <span className="font-semibold text-ink">₹999</span>
          <span className="mx-2 text-muted/40" aria-hidden="true">
            ·
          </span>
          <span className="hidden sm:inline">30-day easy returns</span>
          <span className="sm:hidden">30-day returns</span>
        </span>
      </div>
    </div>
  )
}

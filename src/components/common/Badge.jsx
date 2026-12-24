import { cn } from '@/utils/cn'

/*
 * Lightweight metadata chips. Colour conveys meaning, such as availability or
 * savings, while a translucent fill keeps the product photography prominent.
 */
const variants = {
  accent: 'bg-black/40 text-accent ring-1 ring-inset ring-accent/30 backdrop-blur-sm',
  dark: 'bg-black/40 text-white ring-1 ring-inset ring-white/15 backdrop-blur-sm',
  sale: 'bg-black/40 text-accent ring-1 ring-inset ring-accent/30 backdrop-blur-sm',
  neutral: 'bg-white/[0.04] text-muted ring-1 ring-inset ring-line/10',
  outline: 'border border-line/15 text-ink',
  muted: 'bg-raised text-muted',
}

export default function Badge({ children, variant = 'neutral', className }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[10px] font-medium normal-case tracking-normal',
        variants[variant] || variants.neutral,
        className
      )}
    >
      {children}
    </span>
  )
}

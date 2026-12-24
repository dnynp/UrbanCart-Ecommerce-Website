import { Link } from 'react-router-dom'
import { cn } from '@/utils/cn'

/**
 * UrbanCart brand mark - a compact geometric line-art shopping cart with
 * rounded joints, drawn in Liquid Emerald. It stays legible at favicon size
 * because it uses only three strokes and two wheel dots.
 */
export function LogoMark({ className }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <rect width="64" height="64" rx="18" fill="rgb(var(--surface))" />
      <rect
        x="0.75"
        y="0.75"
        width="62.5"
        height="62.5"
        rx="17.25"
        fill="none"
        stroke="rgb(var(--line))"
        strokeOpacity="0.22"
      />
      <path
        d="M13 17.5h5.1l4.3 19.4h20.4l3.4-13.6H20.4"
        fill="none"
        stroke="rgb(var(--accent))"
        strokeWidth="2.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="27" cy="44.6" r="2.7" fill="rgb(var(--accent))" />
      <circle cx="41.4" cy="44.6" r="2.7" fill="rgb(var(--accent))" />
    </svg>
  )
}

export default function Logo({ className, onClick, showWordmark = true }) {
  return (
    <Link
      to="/"
      onClick={onClick}
      aria-label="UrbanCart - home"
      className={cn('group inline-flex items-center gap-2.5 rounded-full', className)}
    >
      <span className="grid h-9 w-9 place-items-center overflow-hidden rounded-[0.8rem] shadow-[0_10px_28px_-16px_rgba(0,0,0,0.8)] ring-1 ring-line/20 transition duration-300">
        <LogoMark className="h-full w-full" />
      </span>
      {showWordmark && (
        <span className="font-display text-[1.3rem] font-extrabold leading-none tracking-[-0.05em] text-ink">
          UrbanCart<span className="text-accent">.</span>
        </span>
      )}
    </Link>
  )
}

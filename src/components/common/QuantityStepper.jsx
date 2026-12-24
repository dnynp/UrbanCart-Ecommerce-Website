import { Minus, Plus } from 'lucide-react'
import { cn } from '@/utils/cn'

export default function QuantityStepper({
  value,
  onChange,
  min = 1,
  max = 10,
  size = 'md',
  label = 'Quantity',
  className,
}) {
  const safeMax = Math.max(min, Number(max) || min)
  const decrease = () => onChange(Math.max(min, value - 1))
  const increase = () => onChange(Math.min(safeMax, value + 1))

  const buttonClass =
    'grid place-items-center rounded-full text-ink transition hover:bg-line/[0.08] disabled:cursor-not-allowed disabled:opacity-30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink'
  const dimensions =
    size === 'sm'
      ? { box: 'h-9', btn: 'h-8 w-8', icon: 14, text: 'w-7 text-sm' }
      : { box: 'h-11', btn: 'h-9 w-9', icon: 15, text: 'w-9 text-sm' }

  return (
    <div
      className={cn(
        'inline-flex items-center rounded-xl border border-line/[0.15] bg-white/[0.04] p-1',
        dimensions.box,
        className
      )}
      role="group"
      aria-label={label}
    >
      <button
        type="button"
        onClick={decrease}
        disabled={value <= min}
        aria-label={`Decrease ${label.toLowerCase()}`}
        className={cn(buttonClass, dimensions.btn)}
      >
        <Minus size={dimensions.icon} aria-hidden="true" />
      </button>
      <span
        className={cn('text-center font-semibold tabular-nums text-ink', dimensions.text)}
        aria-live="polite"
      >
        {value}
      </span>
      <button
        type="button"
        onClick={increase}
        disabled={value >= safeMax}
        aria-label={`Increase ${label.toLowerCase()}`}
        className={cn(buttonClass, dimensions.btn)}
      >
        <Plus size={dimensions.icon} aria-hidden="true" />
      </button>
    </div>
  )
}

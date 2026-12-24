import { cn } from './cn'

const base =
  'pressable inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl font-semibold transition duration-200 ease-out active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 focus-visible:ring-offset-bg'

const variants = {
  primary: 'btn-emerald',
  secondary: 'btn-glass text-ink',
  outline: 'btn-glass text-ink',
  ghost: 'text-ink hover:bg-white/[0.06]',
  danger: 'bg-red-500 text-white hover:bg-red-600',
  'danger-outline': 'border border-red-500/30 bg-red-500/10 text-red-400 hover:bg-red-500/15',
  glass: 'btn-glass text-ink',
}

const sizes = {
  sm: 'h-9 px-4 text-xs',
  md: 'h-11 px-5 text-sm',
  lg: 'h-12 px-7 text-sm',
  icon: 'h-10 w-10 p-0',
  'icon-sm': 'h-8 w-8 p-0',
  'icon-lg': 'h-12 w-12 p-0',
}

/**
 * Generates class names for button-like elements (links, router Links) that
 * should match the visual style of the Button component.
 */
export function buttonStyles({ variant = 'primary', size = 'md', className } = {}) {
  return cn(base, variants[variant] || variants.primary, sizes[size] || sizes.md, className)
}

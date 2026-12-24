import { Loader2 } from 'lucide-react'
import { buttonStyles } from '@/utils/buttonStyles'

export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  className,
  type = 'button',
  loading = false,
  disabled = false,
  leftIcon = null,
  rightIcon = null,
  ...props
}) {
  return (
    <button
      type={type}
      className={buttonStyles({ variant, size, className })}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...props}
    >
      {loading ? <Loader2 size={16} className="animate-spin" aria-hidden="true" /> : leftIcon}
      {children}
      {!loading && rightIcon}
    </button>
  )
}

import { useId } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { X } from 'lucide-react'
import { cn } from '@/utils/cn'
import { useFocusTrap } from '@/hooks/useFocusTrap'
import { useLockBodyScroll } from '@/hooks/useLockBodyScroll'

const sizes = {
  sm: 'max-w-sm',
  md: 'max-w-lg',
  lg: 'max-w-2xl',
  xl: 'max-w-4xl',
}

export default function Modal({
  open,
  onClose,
  title,
  description,
  children,
  footer,
  size = 'md',
  hideClose = false,
  className,
}) {
  const titleId = useId()
  const descriptionId = useId()
  const reduceMotion = useReducedMotion()
  const containerRef = useFocusTrap(open, onClose)
  useLockBodyScroll(open)

  return createPortal(
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[90] flex items-end justify-center p-0 sm:items-center sm:p-6">
          <motion.div
            className="absolute inset-0 bg-black/[0.65] backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            aria-hidden="true"
          />
          <motion.div
            ref={containerRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            aria-describedby={description ? descriptionId : undefined}
            tabIndex={-1}
            initial={reduceMotion ? false : { opacity: 0, y: 24, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduceMotion ? undefined : { opacity: 0, y: 16, scale: 0.98 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className={cn(
              'glass-strong relative z-10 flex max-h-[90vh] w-full flex-col overflow-hidden rounded-t-4xl shadow-lift outline-none sm:rounded-4xl',
              sizes[size] || sizes.md,
              className
            )}
          >
            <div className="flex items-start justify-between gap-4 px-6 pb-2 pt-6 sm:px-7 sm:pt-7">
              <div>
                <h2 id={titleId} className="text-xl font-semibold sm:text-2xl">
                  {title}
                </h2>
                {description && (
                  <p id={descriptionId} className="mt-2 text-sm leading-6 text-muted">
                    {description}
                  </p>
                )}
              </div>
              {!hideClose && (
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close dialog"
                  className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-muted transition hover:bg-line/[0.08] hover:text-ink"
                >
                  <X size={18} aria-hidden="true" />
                </button>
              )}
            </div>
            <div className="overflow-y-auto px-6 py-4 sm:px-7">{children}</div>
            {footer && (
              <div className="safe-bottom flex flex-col-reverse gap-3 border-t border-line/10 px-6 pb-5 pt-4 sm:flex-row sm:justify-end sm:px-7 sm:pb-6">
                {footer}
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body
  )
}

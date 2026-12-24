import { AlertTriangle, HelpCircle } from 'lucide-react'
import Modal from './Modal'
import Button from './Button'
import { cn } from '@/utils/cn'

export default function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title,
  description,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  tone = 'danger',
  loading = false,
}) {
  const Icon = tone === 'danger' ? AlertTriangle : HelpCircle
  return (
    <Modal
      open={open}
      onClose={loading ? () => {} : onClose}
      title={title}
      size="sm"
      hideClose
      footer={
        <>
          <Button
            variant="outline"
            onClick={onClose}
            disabled={loading}
            className="w-full sm:w-auto"
          >
            {cancelLabel}
          </Button>
          <Button
            variant={tone === 'danger' ? 'danger' : 'primary'}
            onClick={onConfirm}
            loading={loading}
            className="w-full sm:w-auto"
          >
            {confirmLabel}
          </Button>
        </>
      }
    >
      <div className="flex gap-4">
        <div
          className={cn(
            'grid h-11 w-11 shrink-0 place-items-center rounded-2xl',
            tone === 'danger' ? 'bg-red-500/10 text-red-400' : 'bg-accent/10 text-accent-strong'
          )}
        >
          <Icon size={20} aria-hidden="true" />
        </div>
        <p className="pt-1 text-sm leading-6 text-muted">{description}</p>
      </div>
    </Modal>
  )
}

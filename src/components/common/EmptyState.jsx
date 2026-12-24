import { cn } from '@/utils/cn'

export default function EmptyState({ icon: Icon, title, description, action, className }) {
  return (
    <div
      className={cn(
        'glass mx-auto flex max-w-xl flex-col items-center rounded-4xl px-6 py-14 text-center sm:px-12 sm:py-16',
        className
      )}
    >
      {Icon && (
        <div className="mb-6 grid h-16 w-16 place-items-center rounded-2xl bg-accent/[0.12] text-accent-strong ring-1 ring-inset ring-accent/20">
          <Icon size={28} strokeWidth={1.6} aria-hidden="true" />
        </div>
      )}
      <h2 className="text-2xl font-semibold sm:text-3xl">{title}</h2>
      {description && (
        <p className="mt-3 max-w-md text-[15px] leading-7 text-muted">{description}</p>
      )}
      {action && (
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">{action}</div>
      )}
    </div>
  )
}

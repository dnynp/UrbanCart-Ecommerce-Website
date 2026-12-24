import { cn } from '@/utils/cn'

export default function SectionHeading({
  eyebrow,
  title,
  description,
  action,
  align = 'left',
  className,
  id,
}) {
  const centered = align === 'center'
  return (
    <div
      className={cn(
        'flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between',
        centered && 'sm:flex-col sm:items-center sm:text-center',
        className
      )}
    >
      <div className={cn('max-w-2xl', centered && 'mx-auto')}>
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h2
          id={id}
          className="mt-3 text-3xl font-semibold leading-[1.08] sm:text-4xl lg:text-[2.75rem]"
        >
          {title}
        </h2>
        {description && (
          <p className="mt-4 text-[15px] leading-7 text-muted sm:text-base">{description}</p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  )
}

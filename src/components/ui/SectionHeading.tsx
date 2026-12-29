import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'

export function SectionHeading({
  eyebrow,
  title,
  description,
  action,
  align = 'start',
  className,
}: {
  eyebrow?: string
  title: string
  description?: string
  action?: ReactNode
  align?: 'start' | 'center'
  className?: string
}) {
  return (
    <div
      className={cn(
        'flex flex-wrap items-end justify-between gap-4',
        align === 'center' && 'flex-col items-center text-center',
        className,
      )}
    >
      <div className={cn('max-w-2xl space-y-2', align === 'center' && 'mx-auto')}>
        {eyebrow ? (
          <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-gold-700">
            <span className="h-px w-6 bg-gold-500" />
            {eyebrow}
          </span>
        ) : null}
        <h2 className="text-2xl font-bold text-ink-800 sm:text-3xl">{title}</h2>
        {description ? <p className="text-sm leading-7 text-charcoal-500 sm:text-base">{description}</p> : null}
      </div>
      {action}
    </div>
  )
}

import type { ReactNode } from 'react'

export function EmptyState({
  title,
  description,
  action,
  icon,
}: {
  title: string
  description?: string
  action?: ReactNode
  icon?: ReactNode
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-[1.75rem] border border-dashed border-charcoal/15 bg-white/70 px-6 py-14 text-center">
      {icon ? <div className="text-green-600">{icon}</div> : null}
      <h3 className="text-lg font-semibold text-ink-800">{title}</h3>
      {description ? <p className="max-w-md text-sm text-charcoal-500">{description}</p> : null}
      {action}
    </div>
  )
}

import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'

export function StatCard({
  label,
  value,
  hint,
  icon,
  tone = 'cream',
}: {
  label: string
  value: string
  hint?: string
  icon?: ReactNode
  tone?: 'cream' | 'green' | 'gold' | 'dark'
}) {
  const tones = {
    cream: 'bg-white border-cream-200 text-ink-800',
    green: 'bg-green-700 border-green-700 text-white',
    gold: 'bg-gold-600 border-gold-600 text-white',
    dark: 'bg-charcoal border-charcoal text-cream',
  }
  return (
    <div className={cn('rounded-[1.5rem] border p-4', tones[tone])}>
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs opacity-80">{label}</p>
        {icon ? <span className="opacity-80">{icon}</span> : null}
      </div>
      <p className="num mt-2 text-2xl font-bold">{value}</p>
      {hint ? <p className="mt-1 text-[0.68rem] opacity-70">{hint}</p> : null}
    </div>
  )
}

import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'

type Tone = 'green' | 'gold' | 'dark' | 'muted' | 'danger'

const tones: Record<Tone, string> = {
  green: 'bg-green-100 text-green-700',
  gold: 'bg-gold-100 text-gold-700',
  dark: 'bg-charcoal text-cream',
  muted: 'bg-cream-200 text-charcoal-500',
  danger: 'bg-danger-soft text-danger',
}

export function Badge({
  children,
  tone = 'green',
  className,
}: {
  children: ReactNode
  tone?: Tone
  className?: string
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium',
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  )
}

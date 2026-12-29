import { Minus, Plus } from 'lucide-react'
import { cn } from '@/lib/cn'

export function QuantityStepper({
  value,
  onChange,
  min = 1,
  max = 99,
  size = 'md',
  disabled,
}: {
  value: number
  onChange: (next: number) => void
  min?: number
  max?: number
  size?: 'sm' | 'md'
  disabled?: boolean
}) {
  const buttonSize = size === 'sm' ? 'h-8 w-8' : 'h-10 w-10'
  return (
    <div className="inline-flex items-center gap-1 rounded-full border border-charcoal/15 bg-white p-1">
      <button
        type="button"
        aria-label="تقليل الكمية"
        disabled={disabled || value <= min}
        onClick={() => onChange(Math.max(min, value - 1))}
        className={cn(
          'inline-flex items-center justify-center rounded-full text-charcoal transition-colors hover:bg-cream-200 disabled:opacity-40',
          buttonSize,
        )}
      >
        <Minus className="h-4 w-4" />
      </button>
      <span className="num min-w-8 text-center text-sm font-semibold text-ink-800">{value}</span>
      <button
        type="button"
        aria-label="زيادة الكمية"
        disabled={disabled || value >= max}
        onClick={() => onChange(Math.min(max, value + 1))}
        className={cn(
          'inline-flex items-center justify-center rounded-full text-charcoal transition-colors hover:bg-cream-200 disabled:opacity-40',
          buttonSize,
        )}
      >
        <Plus className="h-4 w-4" />
      </button>
    </div>
  )
}

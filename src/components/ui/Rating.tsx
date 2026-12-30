import { Star } from 'lucide-react'
import { cn } from '@/lib/cn'
import { formatNumber } from '@/lib/format'

export function Rating({
  value,
  count,
  size = 'sm',
  className,
  showValue = true,
}: {
  value: number
  count?: number
  size?: 'sm' | 'md'
  className?: string
  showValue?: boolean
}) {
  const stars = [1, 2, 3, 4, 5]
  const starSize = size === 'sm' ? 'h-3.5 w-3.5' : 'h-4 w-4'
  return (
    <div className={cn('flex items-center gap-1.5', className)}>
      <div className="flex items-center gap-0.5" aria-hidden>
        {stars.map((star) => (
          <Star
            key={star}
            className={cn(
              starSize,
              star <= Math.round(value) ? 'fill-gold-500 text-gold-500' : 'fill-transparent text-fg-soft/50',
            )}
          />
        ))}
      </div>
      {showValue ? <span className="num text-xs font-semibold text-fg">{value.toFixed(1)}</span> : null}
      {typeof count === 'number' ? (
        <span className="num text-[0.68rem] text-fg-soft">({formatNumber(count)})</span>
      ) : null}
    </div>
  )
}

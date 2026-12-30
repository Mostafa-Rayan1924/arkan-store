import { formatPrice } from '@/lib/format'
import { cn } from '@/lib/cn'

export function Price({
  value,
  compareAt,
  size = 'md',
  className,
}: {
  value: number
  compareAt?: number
  size?: 'sm' | 'md' | 'lg'
  className?: string
}) {
  const sizes = {
    sm: 'text-sm',
    md: 'text-base',
    lg: 'text-2xl',
  }
  return (
    <div className={cn('flex items-baseline gap-2', className)}>
      <span className={cn('num font-bold text-fg', sizes[size])}>{formatPrice(value)}</span>
      {compareAt && compareAt > value ? (
        <span className="num text-sm text-fg-soft line-through">{formatPrice(compareAt)}</span>
      ) : null}
    </div>
  )
}

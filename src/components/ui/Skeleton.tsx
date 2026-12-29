import { cn } from '@/lib/cn'

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn('animate-pulse rounded-2xl bg-cream-200', className)} />
}

export function ProductCardSkeleton() {
  return (
    <div className="space-y-3 rounded-[1.75rem] border border-cream-200 bg-white p-3">
      <Skeleton className="aspect-square w-full rounded-2xl" />
      <Skeleton className="h-4 w-3/4" />
      <Skeleton className="h-4 w-1/3" />
    </div>
  )
}

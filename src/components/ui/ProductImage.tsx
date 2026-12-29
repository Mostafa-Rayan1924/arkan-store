import { useState } from 'react'
import { Leaf } from 'lucide-react'
import { cn } from '@/lib/cn'

/**
 * Client photos are used when they exist. When a record has no photo yet we
 * show a botanical placeholder instead of borrowing a random product image.
 */
export function ProductImage({
  src,
  alt,
  className,
  sizes,
}: {
  src?: string
  alt: string
  className?: string
  sizes?: string
}) {
  const [failed, setFailed] = useState(false)
  const showPlaceholder = !src || failed

  return (
    <div className={cn('relative overflow-hidden bg-cream-200', className)}>
      {showPlaceholder ? (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-[radial-gradient(120%_120%_at_20%_0%,#E3F2EA_0%,#FBF7E9_45%,#EDE4CE_100%)] text-green-700">
          <Leaf className="h-8 w-8 opacity-70" aria-hidden />
          <span className="text-[0.7rem] font-medium tracking-wide text-green-700/80">صورة قريبًا</span>
        </div>
      ) : (
        <img
          src={src}
          alt={alt}
          loading="lazy"
          decoding="async"
          sizes={sizes}
          onError={() => setFailed(true)}
          className="h-full w-full object-cover transition-transform duration-500 will-change-transform"
        />
      )}
    </div>
  )
}

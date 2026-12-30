import { useState } from 'react'
import { Leaf } from 'lucide-react'
import { cn } from '@/lib/cn'

const tones: Record<string, string> = {
  hair: 'from-[#E7F1EA] via-[#D6E8DD] to-[#BFD9C9]',
  skin: 'from-[#FBF3E4] via-[#F3E3C9] to-[#E7D2AE]',
  body: 'from-[#F9EDE3] via-[#F1DCCB] to-[#E3C6AE]',
  bath: 'from-[#EDF2EC] via-[#DCE7DD] to-[#C6D8C8]',
  default: 'from-cream via-surface-2 to-sand',
}

const darkTones: Record<string, string> = {
  hair: 'dark:from-[#1D2A25] dark:via-[#22322B] dark:to-[#2A3D34]',
  skin: 'dark:from-[#2A2318] dark:via-[#312A1D] dark:to-[#3A3223]',
  body: 'dark:from-[#2A211B] dark:via-[#31261F] dark:to-[#3A2E25]',
  bath: 'dark:from-[#1E2926] dark:via-[#243029] dark:to-[#2B3A31]',
  default: 'dark:from-surface-2 dark:via-surface-2 dark:to-line',
}

/**
 * Client photos are used when they exist. When a product has no photo yet we
 * render a designed tile for its category instead of borrowing an unrelated
 * image. Dropping a real file into public/products/ and setting images[0] is
 * the whole swap.
 */
export function ProductImage({
  src,
  alt,
  className,
  sizes,
  need,
  label,
}: {
  src?: string
  alt: string
  className?: string
  sizes?: string
  need?: string
  label?: string
}) {
  const [failed, setFailed] = useState(false)
  const showPlaceholder = !src || failed
  const tone = need && tones[need] ? need : 'default'

  return (
    <div className={cn('relative overflow-hidden bg-surface-2', className)}>
      {showPlaceholder ? (
        <div
          className={cn(
            'absolute inset-0 flex flex-col items-center justify-center gap-2 bg-gradient-to-br',
            tones[tone],
            darkTones[tone],
          )}
        >
          <div className="absolute inset-0 opacity-[0.18] [background-image:radial-gradient(circle_at_20%_20%,#5BAA8B_0,transparent_45%),radial-gradient(circle_at_80%_70%,#B6803B_0,transparent_45%)]" />
          <Leaf className="relative h-7 w-7 text-green-700/70 dark:text-green-400/70" aria-hidden />
          <span className="relative max-w-[80%] text-center text-[0.68rem] font-medium leading-5 text-ink-700/70 dark:text-cream/70">
            {label ?? 'صورة قريبًا'}
          </span>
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

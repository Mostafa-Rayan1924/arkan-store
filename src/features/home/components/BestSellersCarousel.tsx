import { useEffect, useRef, useState } from 'react'
import { useReducedMotion } from 'framer-motion'
import type { Product } from '@/types'
import { ProductCard } from '@/features/products/ProductCard'

/**
 * صف الأكثر مبيعًا: بيتحرك لوحده كل شوية، وبيقف أول ما المستخدم يلمسه
 * أو يحوّم عليه. بيحترم "تقليل الحركة".
 */
export function BestSellersCarousel({
  products,
  categoryName,
}: {
  products: Product[]
  categoryName: (id: string) => string | undefined
}) {
  const trackRef = useRef<HTMLDivElement>(null)
  const [paused, setPaused] = useState(false)
  const reduced = useReducedMotion()

  useEffect(() => {
    if (paused || reduced || products.length < 3) return
    const el = trackRef.current
    if (!el) return

    const id = window.setInterval(() => {
      const first = el.firstElementChild as HTMLElement | null
      const step = (first?.offsetWidth ?? 260) + 12
      const max = el.scrollWidth - el.clientWidth
      if (max <= 4) return
      const position = Math.abs(el.scrollLeft)
      if (position >= max - 8) {
        el.scrollTo({ left: 0, behavior: 'smooth' })
      } else {
        el.scrollBy({ left: -step, behavior: 'smooth' })
      }
    }, 4200)

    return () => window.clearInterval(id)
  }, [paused, reduced, products.length])

  return (
    <div
      className="relative -mx-4 px-4"
      onPointerEnter={() => setPaused(true)}
      onPointerLeave={() => setPaused(false)}
      onPointerDown={() => setPaused(true)}
      onTouchStart={() => setPaused(true)}
      onFocusCapture={() => setPaused(true)}
    >
      <div
        ref={trackRef}
        className="scroll-x-hide flex snap-x snap-mandatory gap-3 overflow-x-auto pb-1"
      >
        {products.map((product, index) => (
          <div
            key={product.id}
            className="w-[46%] min-w-[46%] shrink-0 snap-start sm:w-[31%] sm:min-w-[31%] lg:w-[23.5%] lg:min-w-[23.5%]"
          >
            <ProductCard product={product} rank={index + 1} categoryName={categoryName(product.categoryId)} />
          </div>
        ))}
      </div>
    </div>
  )
}

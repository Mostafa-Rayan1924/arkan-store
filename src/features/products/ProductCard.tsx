import { Link } from 'react-router-dom'
import { Sparkles } from 'lucide-react'
import type { Product } from '@/types'
import { ProductImage } from '@/components/ui/ProductImage'
import { Badge } from '@/components/ui/Badge'
import { formatPrice } from '@/lib/format'
import { bestPrice, discountPercent, hasAvailableVariant, isPriceOnRequest, priceRange } from './lib'
import { cn } from '@/lib/cn'

export function ProductCard({ product, categoryName }: { product: Product; categoryName?: string }) {
  const range = priceRange(product)
  const price = bestPrice(product)
  const onRequest = isPriceOnRequest(product)
  const available = hasAvailableVariant(product)
  const discount = discountPercent(product)
  const hasRange = range.max > range.min

  return (
    <Link
      to={`/products/${product.slug}`}
      className={cn(
        'group flex flex-col overflow-hidden rounded-[1.75rem] border border-cream-200 bg-white transition-all duration-300',
        'hover:-translate-y-1 hover:border-green-200 hover:shadow-soft',
      )}
    >
      <div className="relative">
        <ProductImage src={product.images[0]} alt={product.name} className="aspect-square w-full" />
        <div className="absolute inset-x-3 top-3 flex items-start justify-between gap-2">
          <div className="flex flex-col gap-1.5">
            {product.isFeatured ? (
              <Badge tone="dark" className="backdrop-blur">
                <Sparkles className="h-3 w-3" /> مميز
              </Badge>
            ) : null}
            {discount ? <Badge tone="gold">خصم {discount}%</Badge> : null}
          </div>
          {!available ? <Badge tone="muted">غير متوفر</Badge> : null}
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-1.5 p-4">
        {categoryName ? (
          <span className="text-[0.68rem] font-medium tracking-wide text-gold-700">{categoryName}</span>
        ) : null}
        <h3 className="line-clamp-2 text-[0.95rem] font-semibold leading-6 text-ink-800 group-hover:text-green-700">
          {product.name}
        </h3>
        <div className="mt-auto flex items-end justify-between gap-2 pt-2">
          <div>
            {onRequest ? (
              <span className="text-sm font-semibold text-charcoal-400">السعر عند التأكيد</span>
            ) : (
              <div className="flex flex-col">
                {hasRange ? <span className="text-[0.65rem] text-charcoal-400">يبدأ من</span> : null}
                <span className="num text-base font-bold text-ink-800">{formatPrice(price)}</span>
              </div>
            )}
          </div>
          {product.optionGroups.length > 0 ? (
            <span className="text-[0.65rem] text-charcoal-400">
              {product.optionGroups.length} اختيارات
            </span>
          ) : null}
        </div>
      </div>
    </Link>
  )
}

import { Link } from 'react-router-dom'
import { Plus, Sparkles, TrendingUp } from 'lucide-react'
import { toast } from 'sonner'
import type { Product } from '@/types'
import { ProductImage } from '@/components/ui/ProductImage'
import { Badge } from '@/components/ui/Badge'
import { Rating } from '@/components/ui/Rating'
import { formatPrice } from '@/lib/format'
import { bestPrice, discountPercent, hasAvailableVariant, isPriceOnRequest, priceRange } from './lib'
import { useCartStore } from '@/stores/cartStore'
import { cn } from '@/lib/cn'
import { flyToCart } from '@/components/layout/FlyToCart'

export function ProductCard({
  product,
  categoryName,
  rank,
}: {
  product: Product
  categoryName?: string
  rank?: number
}) {
  const range = priceRange(product)
  const price = bestPrice(product)
  const onRequest = isPriceOnRequest(product)
  const available = hasAvailableVariant(product)
  const discount = discountPercent(product)
  const hasRange = range.max > range.min
  const addProduct = useCartStore((state) => state.addProduct)
  const singleVariant = product.variants.length === 1 ? product.variants[0] : undefined

  const quickAdd = (event: React.MouseEvent) => {
    event.preventDefault()
    if (!singleVariant || !available) {
      window.location.href = `/products/${product.slug}`
      return
    }
    flyToCart({ x: event.clientX, y: event.clientY })
    addProduct(product, singleVariant, 1)
    toast.success('تمت الإضافة للسلة')
  }

  return (
    <Link
      to={`/products/${product.slug}`}
      className={cn(
        'group relative flex h-full flex-col rounded-[1.6rem] border border-line bg-surface transition-all duration-300',
        'hover:-translate-y-1 hover:border-green-500/40 hover:shadow-soft',
      )}
    >
      <div className="relative overflow-hidden rounded-t-[1.6rem]">
        <ProductImage
          src={product.images[0]}
          alt={product.name}
          need={product.needs[0]}
          label={categoryName}
          className="aspect-square w-full"
        />
        <div className="absolute inset-x-3 top-3 flex items-start justify-between gap-2">
          <div className="flex flex-col items-start gap-1.5">
            {rank ? (
              <Badge tone="dark" className="gap-1">
                <TrendingUp className="h-3 w-3" /> الأكثر مبيعًا #{rank}
              </Badge>
            ) : product.isFeatured ? (
              <Badge tone="dark">
                <Sparkles className="h-3 w-3" /> مميز
              </Badge>
            ) : null}
            {discount ? <Badge tone="gold">خصم {discount}%</Badge> : null}
          </div>
          {!available ? <Badge tone="muted">غير متوفر</Badge> : null}
        </div>
        <button
          onClick={quickAdd}
          aria-label={`إضافة ${product.name} للسلة`}
          className="absolute bottom-3 left-3 grid h-10 w-10 place-items-center rounded-full bg-charcoal/95 text-cream shadow-lift ring-2 ring-white/40 backdrop-blur-sm transition-all hover:scale-105 hover:bg-green-700 dark:ring-charcoal/40"
        >
          <Plus className="h-4 w-4" />
        </button>
      </div>

      <div className="flex flex-1 flex-col gap-1.5 p-3.5">
        <div className="flex items-center justify-between gap-2">
          {categoryName ? (
            <span className="text-[0.66rem] font-semibold tracking-wide text-gold-700 dark:text-gold-400">{categoryName}</span>
          ) : null}
          {product.rating > 0 ? <Rating value={product.rating} count={product.reviewCount} /> : null}
        </div>
        <h3 className="line-clamp-2 min-h-[2.6rem] text-[0.9rem] font-bold leading-5 text-fg group-hover:text-green-700 dark:group-hover:text-green-400">
          {product.name}
        </h3>
        <div className="mt-auto flex flex-wrap items-end justify-between gap-x-2 gap-y-1 pb-1 pt-1.5">
          {onRequest ? (
            <span className="text-[0.8rem] font-semibold text-fg-soft">السعر عند التواصل</span>
          ) : (
            <div className="flex flex-col">
              {hasRange ? <span className="text-[0.62rem] text-fg-soft">يبدأ من</span> : null}
              <div className="flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5">
                <span className="num whitespace-nowrap text-[1rem] font-extrabold text-fg">{formatPrice(price)}</span>
                {discount && product.variants[0]?.compareAtPrice ? (
                  <span className="num whitespace-nowrap text-[0.68rem] text-fg-soft line-through">
                    {formatPrice(product.variants[0].compareAtPrice)}
                  </span>
                ) : null}
              </div>
            </div>
          )}
        </div>
      </div>
    </Link>
  )
}

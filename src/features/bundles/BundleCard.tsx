import { Link } from 'react-router-dom'
import { Gift } from 'lucide-react'
import type { Bundle, Product } from '@/types'
import { ProductImage } from '@/components/ui/ProductImage'
import { Badge } from '@/components/ui/Badge'
import { formatPrice } from '@/lib/format'
import { bundleContents, bundleOriginalTotal } from './lib'

const BUNDLE_FALLBACK_PHOTOS: Record<string, string> = {
  'bnd-anootha': '/products/instagram/DhaPqM2vDDk.jpg',
  'bnd-hair': '/products/instagram/DhVW_kohnoi.jpg',
  'bnd-bath': '/products/instagram/DhakTQ5tDuB.jpg',
  'bnd-body': '/products/instagram/DhaPqM2vDDk.jpg',
}

function fallbackPhoto(id: string) {
  return BUNDLE_FALLBACK_PHOTOS[id] ?? '/products/instagram/DhaPqM2vDDk.jpg'
}

export function BundleCard({ bundle, products }: { bundle: Bundle; products: Product[] }) {
  const original = bundleOriginalTotal(bundle, products)
  const contents = bundleContents(bundle, products)
  const saving = Math.max(0, original - bundle.bundlePrice)

  return (
    <Link
      to={`/bundles/${bundle.slug}`}
      className="group flex flex-col overflow-hidden rounded-[1.75rem] border border-line bg-surface transition-all duration-300 hover:-translate-y-1 hover:shadow-soft"
    >
      <div className="relative">
        <ProductImage
          src={bundle.images?.[0] || bundle.image || contents.find((entry) => entry.product.images[0])?.product.images[0] || fallbackPhoto(bundle.id)}
          alt={bundle.name}
          className="aspect-[4/3] w-full"
        />
        <div className="absolute inset-x-3 top-3 flex justify-between">
          <Badge tone="gold">
            <Gift className="h-3 w-3" /> باقة
          </Badge>
          {saving > 0 ? <Badge tone="dark">توفير {formatPrice(saving)}</Badge> : null}
        </div>
      </div>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <h3 className="text-[0.95rem] font-semibold text-fg group-hover:text-green-700">{bundle.name}</h3>
        <p className="line-clamp-2 text-xs leading-6 text-fg-soft">
          {contents.length > 0 ? contents.map((entry) => entry.product.name).join(' + ') : 'تفاصيل الباقة قريبًا'}
        </p>
        <div className="mt-auto flex items-baseline gap-2 pt-2">
          <span className="num text-base font-bold text-fg">{formatPrice(bundle.bundlePrice)}</span>
          {original > bundle.bundlePrice ? (
            <span className="num text-sm text-fg-soft line-through">{formatPrice(original)}</span>
          ) : null}
        </div>
      </div>
    </Link>
  )
}

import type { Bundle, CartItem, Product } from '@/types'
import { bundleOriginalTotal } from '@/features/bundles/lib'
import { isBundleActive } from '@/lib/pricing'

export interface CartChange {
  itemId: string
  name: string
  kind: 'price' | 'unavailable' | 'expired'
  from?: number
  to?: number
}

export interface RevalidationResult {
  items: CartItem[]
  changes: CartChange[]
  blocked: boolean
}

/**
 * Re-checks the cart against live data before checkout.
 * Prices and availability in the cart are snapshots; they are refreshed here
 * so the customer never sends the merchant a stale price.
 */
export function revalidateCart(items: CartItem[], products: Product[], bundles: Bundle[]): RevalidationResult {
  const changes: CartChange[] = []

  const next = items.map((item) => {
    if (item.kind === 'product') {
      const product = products.find((candidate) => candidate.id === item.productId)
      const variant = product?.variants.find((candidate) => candidate.id === item.variantId)
      if (!product || !variant) {
        changes.push({ itemId: item.id, name: item.snapshot.name, kind: 'unavailable' })
        return { ...item, snapshot: { ...item.snapshot, isAvailable: false } }
      }
      if (!variant.isAvailable || variant.price <= 0) {
        changes.push({ itemId: item.id, name: item.snapshot.name, kind: 'unavailable' })
        return { ...item, snapshot: { ...item.snapshot, isAvailable: false } }
      }
      if (variant.price !== item.snapshot.price) {
        changes.push({
          itemId: item.id,
          name: item.snapshot.name,
          kind: 'price',
          from: item.snapshot.price,
          to: variant.price,
        })
        return {
          ...item,
          snapshot: {
            ...item.snapshot,
            price: variant.price,
            compareAtPrice: variant.compareAtPrice,
            isAvailable: true,
          },
        }
      }
      return { ...item, snapshot: { ...item.snapshot, isAvailable: true } }
    }

    const bundle = bundles.find((candidate) => candidate.id === item.bundleId)
    if (!bundle || !isBundleActive(bundle)) {
      changes.push({ itemId: item.id, name: item.snapshot.name, kind: 'expired' })
      return { ...item, snapshot: { ...item.snapshot, isAvailable: false } }
    }
    const original = bundleOriginalTotal(bundle, products)
    if (bundle.bundlePrice !== item.snapshot.price) {
      changes.push({
        itemId: item.id,
        name: item.snapshot.name,
        kind: 'price',
        from: item.snapshot.price,
        to: bundle.bundlePrice,
      })
    }
    return {
      ...item,
      snapshot: {
        ...item.snapshot,
        price: bundle.bundlePrice,
        originalTotalPrice: original,
        isAvailable: true,
      },
    }
  })

  return {
    items: next,
    changes,
    blocked: next.some((item) => item.snapshot.isAvailable === false),
  }
}

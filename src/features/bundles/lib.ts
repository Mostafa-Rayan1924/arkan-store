import type { Bundle, BundleItem, Product, ProductVariant } from '@/types'

export interface ResolvedBundleItem {
  item: BundleItem
  product: Product
  variant: ProductVariant
  unitPrice: number
}

export function findVariant(product: Product | undefined, variantId?: string): ProductVariant | undefined {
  if (!product) return undefined
  if (variantId) {
    const match = product.variants.find((variant) => variant.id === variantId)
    if (match) return match
  }
  return product.variants.find((variant) => variant.isAvailable) ?? product.variants[0]
}

/** Resolves the exact variant a bundle line points at, falling back to the first available one. */
export function resolveBundleItem(item: BundleItem, products: Product[]): ResolvedBundleItem | null {
  const product = products.find((candidate) => candidate.id === item.productId)
  if (!product) return null
  const variant = findVariant(product, item.variantId)
  if (!variant) return null
  return { item, product, variant, unitPrice: variant.price }
}

export function bundleOriginalTotal(bundle: Bundle, products: Product[]): number {
  return bundle.items.reduce((sum, item) => {
    const resolved = resolveBundleItem(item, products)
    if (!resolved) return sum
    return sum + resolved.unitPrice * item.quantity
  }, 0)
}

export function bundleContents(bundle: Bundle, products: Product[]): ResolvedBundleItem[] {
  return bundle.items
    .map((item) => resolveBundleItem(item, products))
    .filter((value): value is ResolvedBundleItem => value !== null)
}

export function bundleSaving(bundle: Bundle, products: Product[]): number {
  const original = bundleOriginalTotal(bundle, products)
  return Math.max(0, original - bundle.bundlePrice)
}

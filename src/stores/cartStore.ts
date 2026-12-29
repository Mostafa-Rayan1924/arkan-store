import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Bundle, BundleCartItem, CartItem, DeliveryDiscount, Product, ProductCartItem, ProductVariant } from '@/types'

function optionsOf(product: Product, variant: ProductVariant) {
  return variant.selectedOptions.map((selected) => {
    const group = product.optionGroups.find((candidate) => candidate.id === selected.groupId)
    const value = group?.values.find((candidate) => candidate.id === selected.valueId)
    return { groupName: group?.name ?? '', valueLabel: value?.label ?? '' }
  })
}

interface CartState {
  items: CartItem[]
  lastAddedId: string | null
  addProduct: (product: Product, variant: ProductVariant, quantity?: number) => void
  addBundle: (
    bundle: Bundle,
    contents: { name: string; options: { groupName: string; valueLabel: string }[]; quantity: number }[],
    deliveryDiscount: DeliveryDiscount,
    quantity?: number,
  ) => void
  setQuantity: (itemId: string, quantity: number) => void
  removeItem: (itemId: string) => void
  clear: () => void
  replaceItems: (items: CartItem[]) => void
}

export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      lastAddedId: null,
      addProduct: (product, variant, quantity = 1) =>
        set((state) => {
          const id = `${product.id}:${variant.id}`
          const existing = state.items.find((item) => item.id === id)
          if (existing) {
            return {
              lastAddedId: id,
              items: state.items.map((item) =>
                item.id === id ? { ...item, quantity: item.quantity + quantity } : item,
              ),
            }
          }
          const item: ProductCartItem = {
            id,
            kind: 'product',
            productId: product.id,
            variantId: variant.id,
            quantity,
            snapshot: {
              name: product.name,
              slug: product.slug,
              image: variant.image ?? product.images[0],
              price: variant.price,
              compareAtPrice: variant.compareAtPrice,
              options: optionsOf(product, variant),
              isAvailable: variant.isAvailable,
            },
            addedAt: new Date().toISOString(),
          }
          return { lastAddedId: id, items: [...state.items, item] }
        }),
      addBundle: (bundle, contents, deliveryDiscount, quantity = 1) =>
        set((state) => {
          const id = bundle.id
          const existing = state.items.find((item) => item.id === id)
          if (existing) {
            return {
              lastAddedId: id,
              items: state.items.map((item) =>
                item.id === id ? { ...item, quantity: item.quantity + quantity } : item,
              ),
            }
          }
          const item: BundleCartItem = {
            id,
            kind: 'bundle',
            bundleId: bundle.id,
            quantity,
            snapshot: {
              name: bundle.name,
              slug: bundle.slug,
              image: bundle.image,
              price: bundle.bundlePrice,
              originalTotalPrice: bundle.originalTotalPrice,
              contents,
              deliveryDiscount,
              isAvailable: true,
            },
            addedAt: new Date().toISOString(),
          }
          return { lastAddedId: id, items: [...state.items, item] }
        }),
      setQuantity: (itemId, quantity) =>
        set((state) => ({
          items: state.items.map((item) =>
            item.id === itemId ? { ...item, quantity: Math.max(1, Math.min(99, quantity)) } : item,
          ),
        })),
      removeItem: (itemId) =>
        set((state) => ({ items: state.items.filter((item) => item.id !== itemId) })),
      clear: () => set({ items: [], lastAddedId: null }),
      replaceItems: (items) => set({ items }),
    }),
    { name: 'arkan-cart-v1', version: 1 },
  ),
)

export function cartCount(items: CartItem[]): number {
  return items.reduce((sum, item) => sum + item.quantity, 0)
}

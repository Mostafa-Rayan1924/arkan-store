import type { Product, ProductOptionGroup, ProductVariant, SelectedOption } from '@/types'

export function variantUnitPrice(product: Product): number[] {
  return product.variants.map((variant) => variant.price).filter((price) => price > 0)
}

export function priceRange(product: Product): { min: number; max: number } {
  const prices = variantUnitPrice(product)
  if (prices.length === 0) return { min: 0, max: 0 }
  return { min: Math.min(...prices), max: Math.max(...prices) }
}

/** Cheapest purchasable price, used for sorting and card display. */
export function bestPrice(product: Product): number {
  const available = product.variants.filter((variant) => variant.isAvailable && variant.price > 0)
  const prices = (available.length > 0 ? available : product.variants).map((variant) => variant.price)
  const positive = prices.filter((price) => price > 0)
  return positive.length > 0 ? Math.min(...positive) : 0
}

export function hasAvailableVariant(product: Product): boolean {
  return product.variants.some((variant) => variant.isAvailable && variant.price > 0)
}

/** True when the merchant has not published a price yet (client rule: never invent one). */
export function isPriceOnRequest(product: Product): boolean {
  return !product.variants.some((variant) => variant.price > 0)
}

export function discountPercent(product: Product): number | null {
  const variant = product.variants.find(
    (candidate) => candidate.isAvailable && candidate.compareAtPrice && candidate.compareAtPrice > candidate.price,
  )
  if (!variant?.compareAtPrice) return null
  return Math.round(((variant.compareAtPrice - variant.price) / variant.compareAtPrice) * 100)
}

export function variantLabel(product: Product, variant: ProductVariant): string {
  return variant.selectedOptions
    .map((selected) => {
      const group = product.optionGroups.find((candidate) => candidate.id === selected.groupId)
      const value = group?.values.find((candidate) => candidate.id === selected.valueId)
      return value?.label ?? ''
    })
    .filter(Boolean)
    .join(' · ')
}

export function findVariantBySelection(
  product: Product,
  selection: Record<string, string>,
): ProductVariant | undefined {
  return product.variants.find((variant) =>
    product.optionGroups.every((group) => {
      const chosen = selection[group.id]
      if (!chosen) return false
      return variant.selectedOptions.some(
        (selected) => selected.groupId === group.id && selected.valueId === chosen,
      )
    }),
  )
}

export function isSelectionComplete(product: Product, selection: Record<string, string>): boolean {
  return product.optionGroups.every((group) => Boolean(selection[group.id]))
}

export interface OptionValueState {
  id: string
  label: string
  available: boolean
}

export interface OptionGroupState {
  id: string
  name: string
  values: OptionValueState[]
}

/**
 * A value stays visible even when unavailable, so the customer sees that
 * «٣٠٠ مل» exists but is out of stock right now.
 */
export function optionStates(product: Product, selection: Record<string, string>): OptionGroupState[] {
  return product.optionGroups
    .slice()
    .sort((a, b) => a.order - b.order)
    .map((group: ProductOptionGroup) => ({
      id: group.id,
      name: group.name,
      values: group.values
        .slice()
        .sort((a, b) => a.order - b.order)
        .map((value) => {
          const available = product.variants.some((variant) => {
            if (!variant.isAvailable) return false
            if (!variant.selectedOptions.some((s) => s.groupId === group.id && s.valueId === value.id)) {
              return false
            }
            return product.optionGroups.every((otherGroup) => {
              if (otherGroup.id === group.id) return true
              const chosen = selection[otherGroup.id]
              if (!chosen) return true
              return variant.selectedOptions.some(
                (selected) => selected.groupId === otherGroup.id && selected.valueId === chosen,
              )
            })
          })
          return { id: value.id, label: value.label, available: available && value.isAvailable }
        }),
    }))
}

export function defaultSelection(product: Product): Record<string, string> {
  const firstAvailable =
    product.variants.find((variant) => variant.isAvailable && variant.price > 0) ?? product.variants[0]
  const selection: Record<string, string> = {}
  if (!firstAvailable) return selection
  for (const selected of firstAvailable.selectedOptions) {
    selection[selected.groupId] = selected.valueId
  }
  return selection
}

export function selectionFromVariant(variant: ProductVariant): Record<string, string> {
  const selection: Record<string, string> = {}
  for (const selected of variant.selectedOptions) selection[selected.groupId] = selected.valueId
  return selection
}

export function selectedOptionsOf(product: Product, variant: ProductVariant): SelectedOption[] {
  return variant.selectedOptions.filter((selected) =>
    product.optionGroups.some((group) => group.id === selected.groupId),
  )
}

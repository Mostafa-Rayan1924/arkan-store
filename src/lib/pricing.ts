import type {
  Bundle,
  CartItem,
  CartPricingLine,
  DeliverySettings,
  Offer,
  OrderTotals,
} from '@/types'

/**
 * Discount priority (documented in docs/phase-1-analysis.md):
 * 1. A bundle's own price wins over any offer on the same bundle items.
 * 2. Per line, only ONE discount applies: the larger of the product's
 *    compare-at saving and the best active product offer. Never both.
 * 3. Order-level offers apply once, after line discounts.
 * 4. Delivery reductions are combined by taking the best single reduction
 *    (free delivery beats a partial one); never stacked.
 * 5. Dates are re-checked at cart, checkout and dashboard time, not just render.
 */

export function isOfferActive(offer: Offer, now: Date = new Date()): boolean {
  if (!offer.isActive) return false
  const start = new Date(offer.startDate).getTime()
  const end = new Date(offer.endDate).getTime()
  const t = now.getTime()
  return t >= start && t <= end
}

export function isBundleActive(bundle: Bundle, now: Date = new Date()): boolean {
  if (!bundle.isActive) return false
  const start = new Date(bundle.startDate).getTime()
  const end = new Date(bundle.endDate).getTime()
  const t = now.getTime()
  return t >= start && t <= end
}

function offerAmount(base: number, offer: Offer): number {
  if (offer.discountType === 'percent') return Math.min(base, (base * offer.discountValue) / 100)
  if (offer.discountType === 'amount') return Math.min(base, offer.discountValue)
  return 0
}

function bestOffer(offers: Offer[], base: number, targetIds?: string[], kind?: 'product' | 'bundle'): number {
  let best = 0
  for (const offer of offers) {
    if (offer.discountType === 'delivery-free' || offer.discountType === 'delivery-amount') continue
    if (kind === 'product' && offer.appliesTo !== 'product') continue
    if (kind === 'bundle' && offer.appliesTo !== 'bundle') continue
    if (targetIds && offer.targetIds.length > 0 && !offer.targetIds.some((id) => targetIds.includes(id))) continue
    const value = offerAmount(base, offer)
    if (value > best) best = value
  }
  return best
}

export function itemLabel(item: CartItem): string {
  if (item.kind !== 'product') return item.snapshot.name
  const options = item.snapshot.options.map((option) => option.valueLabel).join(' · ')
  return options ? `${item.snapshot.name} — ${options}` : item.snapshot.name
}

export interface PricingResult {
  lines: CartPricingLine[]
  totals: OrderTotals
  notes: string[]
  itemsCount: number
}

export function calculateCart(
  items: CartItem[],
  offers: Offer[],
  delivery: DeliverySettings,
  now: Date = new Date(),
): PricingResult {
  const active = offers.filter((offer) => isOfferActive(offer, now))
  const lines: CartPricingLine[] = []
  let itemsSubtotal = 0
  let productDiscount = 0
  let bundleSavings = 0
  let itemsCount = 0
  const notes: string[] = []

  for (const item of items) {
    const listTotal = item.snapshot.price * item.quantity
    itemsSubtotal += listTotal
    itemsCount += item.quantity

    if (item.kind === 'product') {
      // compareAtPrice is a reference price, not a second discount: it is only reported as savings.
      const compare = item.snapshot.compareAtPrice ?? 0
      const savings = Math.max(0, compare - item.snapshot.price) * item.quantity
      const offerSaving = bestOffer(active, item.snapshot.price, [item.productId], 'product')
      const discount = offerSaving * item.quantity
      productDiscount += discount
      lines.push({
        itemId: item.id,
        name: itemLabel(item),
        quantity: item.quantity,
        listTotal,
        discount,
        total: listTotal - discount,
        savings,
        note: offerSaving > 0 ? 'عرض ساري' : undefined,
      })
    } else {
      const original = item.snapshot.originalTotalPrice
      const savings = Math.max(0, original - item.snapshot.price) * item.quantity
      const offerSaving = bestOffer(active, item.snapshot.price, [item.bundleId], 'bundle')
      const discount = offerSaving * item.quantity
      bundleSavings += savings
      lines.push({
        itemId: item.id,
        name: itemLabel(item),
        quantity: item.quantity,
        listTotal,
        discount,
        total: listTotal - discount,
        savings,
        note: 'سعر الباقة',
      })
    }
  }

  const itemsTotal = itemsSubtotal - productDiscount

  const orderOffers = active.filter(
    (offer) => offer.appliesTo === 'order' && itemsTotal >= (offer.minOrderTotal ?? 0),
  )
  const orderDiscount = orderOffers
    .filter((offer) => offer.discountType === 'percent' || offer.discountType === 'amount')
    .reduce((max, offer) => Math.max(max, offerAmount(itemsTotal, offer)), 0)

  let deliveryFee = delivery.fee
  if (delivery.freeDeliveryEnabled && itemsTotal >= (delivery.freeDeliveryThreshold ?? 0) && itemsTotal > 0) {
    deliveryFee = 0
    notes.push('التوصيل مجاني على هذا الطلب')
  }
  if (delivery.discountMode === 'free') deliveryFee = 0
  else if (delivery.discountMode === 'amount') deliveryFee = Math.max(0, deliveryFee - delivery.discountValue)
  else if (delivery.discountMode === 'percent') deliveryFee = Math.max(0, deliveryFee - (deliveryFee * delivery.discountValue) / 100)

  for (const offer of orderOffers) {
    if (offer.discountType === 'delivery-free') deliveryFee = 0
    else if (offer.discountType === 'delivery-amount') deliveryFee = Math.max(0, deliveryFee - offer.discountValue)
  }

  for (const item of items) {
    if (item.kind !== 'bundle') continue
    const mode = item.snapshot.deliveryDiscount.mode
    const value = item.snapshot.deliveryDiscount.value
    if (mode === 'free') deliveryFee = 0
    else if (mode === 'amount') deliveryFee = Math.max(0, deliveryFee - value)
    else if (mode === 'percent') deliveryFee = Math.max(0, deliveryFee - (deliveryFee * value) / 100)
  }

  if (items.length === 0) deliveryFee = 0

  const deliveryDiscount = Math.max(0, delivery.fee - deliveryFee)
  const total = Math.max(0, itemsTotal - orderDiscount) + deliveryFee

  return {
    lines,
    itemsCount,
    notes,
    totals: {
      itemsSubtotal,
      productDiscount: productDiscount + orderDiscount,
      bundleSavings,
      deliveryFee,
      deliveryDiscount,
      total,
    },
  }
}

import { useMemo } from 'react'
import { useCartStore } from '@/stores/cartStore'
import { useOffers, useSettings } from '@/hooks/queries'
import { calculateCart } from '@/lib/pricing'
import type { DeliverySettings } from '@/types'

const fallbackDelivery: DeliverySettings = {
  fee: 75,
  freeDeliveryEnabled: true,
  freeDeliveryThreshold: 600,
  discountMode: 'none',
  discountValue: 0,
}

export function useCartPricing() {
  const items = useCartStore((state) => state.items)
  const { data: offers = [] } = useOffers()
  const { data: settings } = useSettings()
  const delivery = settings?.delivery ?? fallbackDelivery

  return useMemo(() => calculateCart(items, offers, delivery), [items, offers, delivery])
}

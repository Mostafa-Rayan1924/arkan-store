import type { OrderStatus } from '@/types'

export const orderStatuses: OrderStatus[] = [
  'new',
  'review',
  'confirmed',
  'preparing',
  'shipped',
  'completed',
  'cancelled',
]

export const orderStatusLabels: Record<OrderStatus, string> = {
  new: 'جديد',
  review: 'قيد المراجعة',
  confirmed: 'تم التأكيد',
  preparing: 'جاري التجهيز',
  shipped: 'تم الشحن',
  completed: 'مكتمل',
  cancelled: 'ملغي',
}

export function orderStatusLabel(status: OrderStatus): string {
  return orderStatusLabels[status]
}

export function orderStatusTone(status: OrderStatus): 'green' | 'gold' | 'dark' | 'muted' | 'danger' {
  switch (status) {
    case 'new':
      return 'gold'
    case 'review':
      return 'muted'
    case 'confirmed':
    case 'preparing':
      return 'green'
    case 'shipped':
      return 'dark'
    case 'completed':
      return 'green'
    case 'cancelled':
      return 'danger'
    default:
      return 'muted'
  }
}

import type { CartPricingLine, Customer, OrderTotals } from '@/types'
import { formatPrice } from './format'

export function normalizeWhatsappNumber(raw: string): string | null {
  const digits = (raw || '').replace(/[^\d]/g, '')
  if (digits.length < 8) return null
  if (digits.startsWith('20')) return digits
  if (digits.startsWith('0')) return `20${digits.slice(1)}`
  return digits
}

export interface WhatsappOrderPayload {
  storeName: string
  customer: Customer
  lines: CartPricingLine[]
  totals: OrderTotals
}

/** The message the customer sends the merchant. Readable, ordered, Arabic. */
export function buildOrderMessage({ storeName, customer, lines, totals }: WhatsappOrderPayload): string {
  const rows: string[] = []
  rows.push(`*طلب جديد من موقع ${storeName}*`)
  rows.push('')
  rows.push('*بيانات العميل*')
  rows.push(`الاسم: ${customer.name}`)
  rows.push(`الهاتف: ${customer.phone}`)
  rows.push(`المحافظة: ${customer.governorate}`)
  rows.push(`المنطقة: ${customer.area}`)
  rows.push(`العنوان: ${customer.address}`)
  if (customer.notes?.trim()) rows.push(`ملاحظات: ${customer.notes.trim()}`)
  rows.push('')
  rows.push('*المنتجات*')
  lines.forEach((line, index) => {
    rows.push(`${index + 1}) ${line.name}`)
    rows.push(`   الكمية: ${line.quantity} × ${formatPrice(line.listTotal / Math.max(line.quantity, 1))}`)
    if (line.discount > 0) rows.push(`   الخصم: -${formatPrice(line.discount)}`)
    rows.push(`   الإجمالي: ${formatPrice(line.total)}`)
  })
  rows.push('')
  rows.push('*الملخص*')
  rows.push(`إجمالي المنتجات: ${formatPrice(totals.itemsSubtotal)}`)
  if (totals.productDiscount > 0) rows.push(`خصم المنتجات: -${formatPrice(totals.productDiscount)}`)
  if (totals.bundleSavings > 0) rows.push(`توفير الباقات: -${formatPrice(totals.bundleSavings)}`)
  rows.push(`التوصيل: ${totals.deliveryFee === 0 ? 'مجاني' : formatPrice(totals.deliveryFee)}`)
  if (totals.deliveryDiscount > 0) rows.push(`خصم التوصيل: -${formatPrice(totals.deliveryDiscount)}`)
  rows.push(`*الإجمالي النهائي: ${formatPrice(totals.total)}*`)
  rows.push('')
  rows.push('يرجى تأكيد الطلب وتحديد ميعاد التوصيل.')
  return rows.join('\n')
}

/** Returns null when the store has no usable number, so the UI can explain instead of opening a dead link. */
export function buildWhatsappLink(number: string, message: string): string | null {
  const normalized = normalizeWhatsappNumber(number)
  if (!normalized) return null
  return `https://wa.me/${normalized}?text=${encodeURIComponent(message)}`
}

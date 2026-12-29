const egp = new Intl.NumberFormat('ar-EG-u-nu-latn', {
  style: 'currency',
  currency: 'EGP',
  maximumFractionDigits: 0,
  minimumFractionDigits: 0,
})

const plain = new Intl.NumberFormat('ar-EG-u-nu-latn', { maximumFractionDigits: 0 })

export function formatPrice(value: number): string {
  return egp.format(Math.round(value))
}

export function formatNumber(value: number): string {
  return plain.format(value)
}

const dateFmt = new Intl.DateTimeFormat('ar-EG-u-nu-latn', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
})

const dateTimeFmt = new Intl.DateTimeFormat('ar-EG-u-nu-latn', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
})

export function formatDate(value: string | Date): string {
  return dateFmt.format(new Date(value))
}

export function formatDateTime(value: string | Date): string {
  return dateTimeFmt.format(new Date(value))
}

export function formatPercent(value: number): string {
  return `${plain.format(Math.round(value))}%`
}

export function relativeDays(value: string): string {
  const diff = Math.round((Date.now() - new Date(value).getTime()) / 86_400_000)
  if (diff <= 0) return 'اليوم'
  if (diff === 1) return 'أمس'
  if (diff < 30) return `منذ ${plain.format(diff)} يوم`
  return formatDate(value)
}

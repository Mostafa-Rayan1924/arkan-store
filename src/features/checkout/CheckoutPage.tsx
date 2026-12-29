import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { AlertTriangle, MessageCircle } from 'lucide-react'
import { toast } from 'sonner'
import { useBundles, useProducts, useSettings } from '@/hooks/queries'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { useCartStore } from '@/stores/cartStore'
import { useCartPricing } from '@/features/cart/useCartPricing'
import { revalidateCart } from '@/features/cart/lib'
import { Button } from '@/components/ui/Button'
import { Field, Input, Select, Textarea } from '@/components/ui/Field'
import { EmptyState } from '@/components/ui/EmptyState'
import { formatPrice } from '@/lib/format'
import { governorates } from '@/lib/governorates'
import { buildOrderMessage, buildWhatsappLink } from '@/lib/whatsapp'
import type { Customer } from '@/types'

const schema = z.object({
  name: z.string().min(3, 'اكتبي الاسم بالكامل'),
  phone: z.string().regex(/^01[0125]\d{8}$/, 'رقم موبايل مصري غير صحيح (١١ رقم)'),
  governorate: z.string().min(1, 'اختاري المحافظة'),
  area: z.string().min(2, 'اكتبي المنطقة أو المدينة'),
  address: z.string().min(10, 'العنوان محتاج تفاصيل أكثر (شارع، مبنى، دور)'),
  notes: z.string().max(300, 'الملاحظات طويلة جدًا').optional(),
})

type CheckoutForm = z.infer<typeof schema>

export function CheckoutPage() {
  const items = useCartStore((state) => state.items)
  const replaceItems = useCartStore((state) => state.replaceItems)
  const { lines, totals } = useCartPricing()
  const { data: settings } = useSettings()
  const { data: products = [] } = useProducts({ includeInactive: true })
  const { data: bundles = [] } = useBundles(true)
  const navigate = useNavigate()
  const [submitting, setSubmitting] = useState(false)
  useDocumentTitle('إتمام الطلب | أركان')

  const validation = useMemo(() => revalidateCart(items, products, bundles), [items, products, bundles])

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CheckoutForm>({
    resolver: zodResolver(schema),
    defaultValues: { governorate: '', notes: '' },
  })

  if (items.length === 0) {
    return (
      <div className="container-page py-16">
        <EmptyState
          title="مفيش حاجة لإتمامها"
          description="سلتك فاضية. اختاري منتجاتك الأول."
          action={
            <Link to="/products">
              <Button>تصفح المنتجات</Button>
            </Link>
          }
        />
      </div>
    )
  }

  const onSubmit = (values: CheckoutForm) => {
    if (!settings) return
    if (validation.blocked) {
      toast.error('فيه عناصر غير متوفرة في السلة، راجعيها الأول')
      return
    }
    setSubmitting(true)
    const customer: Customer = { ...values, notes: values.notes?.trim() ?? '' }
    const message = buildOrderMessage({
      storeName: settings.storeName,
      customer,
      lines,
      totals,
    })
    const link = buildWhatsappLink(settings.whatsappNumber, message)
    if (!link) {
      setSubmitting(false)
      toast.error('رقم واتساب المتجر غير مضبوط، حاولي بعدين أو اتصلي على الرقم الأرضي')
      return
    }
    try {
      sessionStorage.setItem('arkan-last-order-message', message)
      sessionStorage.setItem('arkan-last-order-total', String(totals.total))
    } catch {
      // session storage can be blocked; the message still opens in WhatsApp
    }
    window.open(link, '_blank', 'noopener,noreferrer')
    navigate('/checkout/complete', { state: { message, total: totals.total } })
    setSubmitting(false)
  }

  return (
    <div className="container-page py-10">
      <h1 className="text-2xl font-bold text-ink-800 sm:text-3xl">إتمام الطلب</h1>
      <p className="mt-1 text-sm text-charcoal-500">
        بعد ما تكتبي بياناتك، هنفتح واتساب برسالة فيها كل تفاصيل الطلب. التأكيد النهائي من فريق أركان.
      </p>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 rounded-[1.5rem] border border-cream-200 bg-white p-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="الاسم بالكامل" required error={errors.name?.message}>
              <Input placeholder="مثال: منى عبد الرحمن" {...register('name')} />
            </Field>
            <Field label="رقم الموبايل" required error={errors.phone?.message} hint="١١ رقم يبدأ بـ ٠١">
              <Input placeholder="01xxxxxxxxx" inputMode="tel" {...register('phone')} />
            </Field>
            <Field label="المحافظة" required error={errors.governorate?.message}>
              <Select {...register('governorate')}>
                <option value="">اختاري المحافظة</option>
                {governorates.map((governorate) => (
                  <option key={governorate} value={governorate}>
                    {governorate}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="المنطقة / المدينة" required error={errors.area?.message}>
              <Input placeholder="مثال: الهرم" {...register('area')} />
            </Field>
          </div>
          <Field label="العنوان بالتفصيل" required error={errors.address?.message}>
            <Textarea placeholder="الشارع، رقم المبنى، الدور، علامة مميزة" {...register('address')} />
          </Field>
          <Field label="ملاحظات إضافية" error={errors.notes?.message} hint="اختياري">
            <Textarea placeholder="أي تفاصيل تحبي تضيفيها (ميعاد التوصيل، هدية...)" {...register('notes')} />
          </Field>

          {validation.changes.length > 0 ? (
            <div className="rounded-2xl bg-gold-100 p-4 text-xs leading-6 text-gold-800">
              <p className="mb-1 flex items-center gap-2 font-semibold">
                <AlertTriangle className="h-4 w-4" /> في تحديثات على الأسعار أو التوفر
              </p>
              {validation.changes.map((change) => (
                <p key={`${change.itemId}-${change.kind}`}>
                  {change.name}:{' '}
                  {change.kind === 'price'
                    ? `السعر بقى ${formatPrice(change.to ?? 0)} بدل ${formatPrice(change.from ?? 0)}`
                    : change.kind === 'expired'
                      ? 'الباقة انتهت'
                      : 'غير متوفر حاليًا'}
                </p>
              ))}
              <Button
                type="button"
                size="sm"
                variant="outline"
                className="mt-2"
                onClick={() => replaceItems(validation.items)}
              >
                تحديث السلة
              </Button>
            </div>
          ) : null}

          <Button type="submit" size="lg" className="w-full gap-2" loading={submitting} disabled={validation.blocked}>
            <MessageCircle className="h-4 w-4" />
            تأكيد وإرسال على واتساب
          </Button>
          <p className="text-center text-[0.68rem] leading-5 text-charcoal-400">
            الضغط على الزر بيفتح واتساب برسالة جاهزة. الطلب مايتسجلش عند التاجر إلا بعد ما تبعتيه ويتأكد.
          </p>
        </form>

        <aside className="h-fit space-y-4 rounded-[1.5rem] border border-cream-200 bg-white p-5">
          <h2 className="text-base font-semibold text-ink-800">ملخص الطلب</h2>
          <ul className="space-y-2">
            {lines.map((line) => (
              <li key={line.itemId} className="flex items-start justify-between gap-3 text-xs">
                <div>
                  <p className="font-semibold text-ink-800">{line.name}</p>
                  <p className="text-charcoal-400">الكمية: {line.quantity}</p>
                </div>
                <span className="num shrink-0 text-charcoal-500">{formatPrice(line.total)}</span>
              </li>
            ))}
          </ul>
          <dl className="space-y-2 border-t border-cream-200 pt-3 text-sm">
            <div className="flex justify-between text-charcoal-500">
              <dt>إجمالي المنتجات</dt>
              <dd className="num">{formatPrice(totals.itemsSubtotal)}</dd>
            </div>
            {totals.productDiscount > 0 ? (
              <div className="flex justify-between text-green-700">
                <dt>خصم المنتجات</dt>
                <dd className="num">-{formatPrice(totals.productDiscount)}</dd>
              </div>
            ) : null}
            {totals.bundleSavings > 0 ? (
              <div className="flex justify-between text-green-700">
                <dt>وفّرتي في الباقات</dt>
                <dd className="num">{formatPrice(totals.bundleSavings)}</dd>
              </div>
            ) : null}
            <div className="flex justify-between text-charcoal-500">
              <dt>التوصيل</dt>
              <dd className="num">{totals.deliveryFee === 0 ? 'مجاني' : formatPrice(totals.deliveryFee)}</dd>
            </div>
            <div className="flex justify-between border-t border-cream-200 pt-3 text-base font-bold text-ink-800">
              <dt>الإجمالي</dt>
              <dd className="num">{formatPrice(totals.total)}</dd>
            </div>
          </dl>
        </aside>
      </div>
    </div>
  )
}

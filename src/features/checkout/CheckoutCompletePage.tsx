import { Link, useLocation } from 'react-router-dom'
import { CheckCircle2, Info, MessageCircle } from 'lucide-react'
import { useSettings } from '@/hooks/queries'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { Button } from '@/components/ui/Button'
import { formatPrice } from '@/lib/format'
import { buildWhatsappLink } from '@/lib/whatsapp'

interface CompleteState {
  message?: string
  total?: number
}

export function CheckoutCompletePage() {
  const { state } = useLocation() as { state: CompleteState | null }
  const { data: settings } = useSettings()
  useDocumentTitle('تم تجهيز الطلب | أركان')

  const stored = (() => {
    try {
      return sessionStorage.getItem('arkan-last-order-message') ?? ''
    } catch {
      return ''
    }
  })()
  const message = state?.message ?? stored
  const total = state?.total
  const link = settings ? buildWhatsappLink(settings.whatsappNumber, message || 'مرحبًا أركان') : null

  return (
    <div className="container-page max-w-2xl py-14">
      <div className="rounded-[2rem] border border-cream-200 bg-white p-6 text-center sm:p-10">
        <span className="mx-auto mb-4 inline-flex h-14 w-14 items-center justify-center rounded-full bg-green-100 text-green-700">
          <CheckCircle2 className="h-7 w-7" />
        </span>
        <h1 className="text-2xl font-bold text-ink-800">جهزنا رسالة الطلب</h1>
        <p className="mx-auto mt-2 max-w-md text-sm leading-7 text-charcoal-500">
          لو واتساب ما فتحش تلقائيًا، اضغطي على الزر تحت وابعتيه لفريق أركان. بعد ما تبعتيه، الفريق بيراجع الطلب
          ويأكد معاك التفاصيل والتوصيل.
        </p>

        <div className="mt-4 rounded-2xl bg-gold-100 px-4 py-3 text-xs leading-6 text-gold-800">
          <p className="flex items-start gap-2 text-right">
            <Info className="mt-0.5 h-4 w-4 shrink-0" />
            الطلب لسه ما اتسجلش في المتجر. التسجيل بيحصل لما فريق أركان يستلم الرسالة ويأكدها.
          </p>
        </div>

        {total ? <p className="mt-4 text-sm text-charcoal-500">الإجمالي في الرسالة: <span className="num font-bold text-ink-800">{formatPrice(total)}</span></p> : null}

        <div className="mt-6 flex flex-wrap justify-center gap-3">
          {link ? (
            <a href={link} target="_blank" rel="noreferrer">
              <Button size="lg" className="gap-2">
                <MessageCircle className="h-4 w-4" /> فتح واتساب
              </Button>
            </a>
          ) : (
            <p className="rounded-2xl bg-danger-soft px-4 py-3 text-xs text-danger">
              رقم واتساب المتجر غير مضبوط حاليًا، فمش هنقدر نجهز رابط الطلب.
            </p>
          )}
          <Link to="/products">
            <Button size="lg" variant="outline">كملي التسوق</Button>
          </Link>
        </div>

        {message ? (
          <details className="mt-6 text-right">
            <summary className="cursor-pointer text-xs font-semibold text-green-700">معاينة الرسالة</summary>
            <pre className="mt-3 max-h-64 overflow-auto whitespace-pre-wrap rounded-2xl bg-cream p-4 text-[0.72rem] leading-6 text-charcoal-600">
              {message}
            </pre>
          </details>
        ) : null}
      </div>
    </div>
  )
}

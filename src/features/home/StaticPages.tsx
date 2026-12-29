import { Link } from 'react-router-dom'
import { Camera, MapPin, MessageCircle, Phone } from 'lucide-react'
import { useSettings } from '@/hooks/queries'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { Button } from '@/components/ui/Button'
import { SectionHeading } from '@/components/ui/SectionHeading'
import { buildWhatsappLink } from '@/lib/whatsapp'

export function AboutPage() {
  const { data: settings } = useSettings()
  useDocumentTitle('عن أركان | أركان', 'قصة أركان ومنتجاتها الطبيعية.')

  return (
    <div className="container-page py-12">
      <div className="grid items-center gap-10 md:grid-cols-2">
        <div className="space-y-4">
          <SectionHeading eyebrow="عن العلامة" title={settings?.home.aboutTitle ?? 'عن أركان'} />
          <p className="text-sm leading-8 text-charcoal-500">{settings?.home.aboutBody}</p>
          <ul className="space-y-2 text-sm text-charcoal-500">
            <li>• زيوت نباتية وخلطات طبيعية.</li>
            <li>• منتجات عناية بالشعر والبشرة والجسم.</li>
            <li>• مستلزمات الحمام المغربي.</li>
            <li>• توصيل لكل محافظات مصر.</li>
          </ul>
          <Link to="/products">
            <Button>تصفح المنتجات</Button>
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <img src="/products/instagram/DhSZhwtPxtn.jpg" alt="فرع أركان" className="h-56 w-full rounded-[1.5rem] object-cover" loading="lazy" />
          <img src="/products/instagram/DhfcdzehxWZ.jpg" alt="فرع أركان" className="mt-6 h-56 w-full rounded-[1.5rem] object-cover" loading="lazy" />
        </div>
      </div>
    </div>
  )
}

export function ContactPage() {
  const { data: settings } = useSettings()
  useDocumentTitle('تواصل معنا | أركان')
  const link = settings ? buildWhatsappLink(settings.whatsappNumber, 'مرحبًا أركان، عايزة أستفسر.') : null

  return (
    <div className="container-page py-12">
      <SectionHeading
        eyebrow="تواصل"
        title="كلمينا في أي وقت"
        description="أسرع طريقة للتواصل هي واتساب. تقدر كذلك تتابعينا على إنستجرام وقناة واتساب."
      />
      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        <div className="rounded-[1.5rem] border border-cream-200 bg-white p-5">
          <h2 className="text-base font-semibold text-ink-800">بيانات التواصل</h2>
          <ul className="mt-3 space-y-3 text-sm text-charcoal-500">
            {settings?.contactPhone ? (
              <li className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-green-600" /> <span className="num">{settings.contactPhone}</span>
              </li>
            ) : null}
            {settings?.address ? (
              <li className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-green-600" />
                <span className="leading-6">{settings.address}</span>
              </li>
            ) : null}
          </ul>
          {link ? (
            <a href={link} target="_blank" rel="noreferrer" className="mt-4 inline-block">
              <Button className="gap-2">
                <MessageCircle className="h-4 w-4" /> افتحي واتساب
              </Button>
            </a>
          ) : (
            <p className="mt-4 rounded-2xl bg-danger-soft px-3 py-2 text-xs text-danger">
              رقم واتساب المتجر غير مضبوط في الإعدادات.
            </p>
          )}
        </div>
        <div className="rounded-[1.5rem] border border-cream-200 bg-white p-5">
          <h2 className="text-base font-semibold text-ink-800">تابعينا</h2>
          <ul className="mt-3 space-y-3 text-sm text-charcoal-500">
            {settings?.instagramUrl ? (
              <li>
                <a href={settings.instagramUrl} target="_blank" rel="noreferrer" className="flex items-center gap-2 hover:text-green-700">
                  <Camera className="h-4 w-4 text-green-600" /> إنستجرام
                </a>
              </li>
            ) : null}
            {settings?.whatsappChannelUrl ? (
              <li>
                <a href={settings.whatsappChannelUrl} target="_blank" rel="noreferrer" className="flex items-center gap-2 hover:text-green-700">
                  <MessageCircle className="h-4 w-4 text-green-600" /> قناة واتساب
                </a>
              </li>
            ) : null}
          </ul>
          <p className="mt-4 text-xs leading-6 text-charcoal-400">
            مواعيد الرد: يوميًا من ١٠ صباحًا حتى ١٠ مساءً (تقديري، يُحدَّث من لوحة التحكم).
          </p>
        </div>
      </div>
    </div>
  )
}

export function NotFoundPage() {
  useDocumentTitle('الصفحة غير موجودة | أركان')
  return (
    <div className="container-page py-20 text-center">
      <p className="font-display text-6xl font-bold text-green-600">٤٠٤</p>
      <h1 className="mt-3 text-2xl font-bold text-ink-800">الصفحة غير موجودة</h1>
      <p className="mt-2 text-sm text-charcoal-500">يمكن الرابط اتغير أو الصفحة اتشالت.</p>
      <Link to="/" className="mt-6 inline-block">
        <Button>الرجوع للرئيسية</Button>
      </Link>
    </div>
  )
}

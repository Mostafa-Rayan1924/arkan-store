import { Link } from 'react-router-dom'
import { Camera, MessageCircle, MapPin, Phone } from 'lucide-react'
import { useSettings } from '@/hooks/queries'

export function Footer() {
  const { data: settings } = useSettings()

  return (
    <footer className="mt-20 bg-ink-800 text-cream/85">
      <div className="container-page grid gap-10 py-14 md:grid-cols-4">
        <div className="space-y-4 md:col-span-2">
          <div className="flex items-center gap-3">
            <img
              src={settings?.logoUrl ?? '/logo.jpg'}
              alt={settings?.storeName ?? 'أركان'}
              className="h-12 w-12 rounded-full object-cover ring-1 ring-gold-500/40"
            />
            <div>
              <p className="font-display text-lg font-bold text-cream">{settings?.storeName ?? 'أركان'}</p>
              <p className="text-[0.65rem] tracking-[0.2em] text-gold-400">
                {settings?.tagline ?? 'Natural, Organic, Pure'}
              </p>
            </div>
          </div>
          <p className="max-w-sm text-sm leading-7 text-cream/70">{settings?.footerText}</p>
        </div>

        <div className="space-y-3 text-sm">
          <p className="font-semibold text-cream">روابط سريعة</p>
          <ul className="space-y-2 text-cream/70">
            <li><Link to="/products" className="hover:text-gold-300">كل المنتجات</Link></li>
            <li><Link to="/bundles" className="hover:text-gold-300">الباقات</Link></li>
            <li><Link to="/offers" className="hover:text-gold-300">العروض</Link></li>
            <li><Link to="/about" className="hover:text-gold-300">عن أركان</Link></li>
            <li><Link to="/dashboard" className="hover:text-gold-300">لوحة التحكم</Link></li>
          </ul>
        </div>

        <div className="space-y-3 text-sm">
          <p className="font-semibold text-cream">تواصل</p>
          <ul className="space-y-3 text-cream/70">
            {settings?.address ? (
              <li className="flex gap-2">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold-400" />
                <span className="leading-6">{settings.address}</span>
              </li>
            ) : null}
            {settings?.contactPhone ? (
              <li className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-gold-400" />
                <span className="num">{settings.contactPhone}</span>
              </li>
            ) : null}
            {settings?.instagramUrl ? (
              <li>
                <a href={settings.instagramUrl} target="_blank" rel="noreferrer" className="flex items-center gap-2 hover:text-gold-300">
                  <Camera className="h-4 w-4 text-gold-400" />
                  إنستجرام
                </a>
              </li>
            ) : null}
            {settings?.whatsappChannelUrl ? (
              <li>
                <a href={settings.whatsappChannelUrl} target="_blank" rel="noreferrer" className="flex items-center gap-2 hover:text-gold-300">
                  <MessageCircle className="h-4 w-4 text-gold-400" />
                  قناة واتساب
                </a>
              </li>
            ) : null}
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="container-page flex flex-col items-center justify-between gap-2 py-5 text-xs text-cream/50 sm:flex-row">
          <p>© {new Date().getFullYear()} {settings?.storeName ?? 'أركان'} — جميع الحقوق محفوظة.</p>
          <p>الأسعار بالجنيه المصري، وتُعاد مراجعة الطلب عبر واتساب قبل الشحن.</p>
        </div>
      </div>
    </footer>
  )
}

import { useEffect, useState } from 'react'
import { MessageCircle } from 'lucide-react'
import { useSettings } from '@/hooks/queries'
import { buildWhatsappLink } from '@/lib/whatsapp'

/** زر واتساب عائم بيظهر بعد أول تمريرة. */
export function FloatingWhatsapp() {
  const { data: settings } = useSettings()
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 420)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const link = settings?.whatsappNumber
    ? buildWhatsappLink(settings.whatsappNumber, 'مرحبًا أركان، عايزة أستفسر عن المنتجات.')
    : null
  if (!link) return null

  return (
    <a
      href={link}
      target="_blank"
      rel="noreferrer"
      aria-label="اطلبي على واتساب"
      className={`fixed bottom-5 left-4 z-40 inline-flex items-center gap-2 rounded-full bg-green-600 px-4 py-3 text-[0.78rem] font-bold text-white shadow-lift transition-all duration-300 hover:bg-green-700 ${
        visible ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-3 opacity-0'
      }`}
    >
      <MessageCircle className="h-4 w-4" />
      <span className="hidden sm:inline">اطلبي على واتساب</span>
    </a>
  )
}

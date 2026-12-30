import { useEffect, useRef, useState } from 'react'
import { MessageCircle } from 'lucide-react'
import { useSettings } from '@/hooks/queries'
import { buildWhatsappLink } from '@/lib/whatsapp'

/**
 * زر واتساب عائم بيظهر بعد أول تمريرة، وبيختفي لما يكون واقع فوق كارت
 * (باقات، تقييمات، فوتر) عشان ما يغطّيش نص أو سعر.
 */
export function FloatingWhatsapp() {
  const { data: settings } = useSettings()
  const buttonRef = useRef<HTMLAnchorElement | null>(null)
  const [scrolled, setScrolled] = useState(false)
  const [blocked, setBlocked] = useState(false)

  useEffect(() => {
    let frame = 0

    const measure = () => {
      frame = 0
      setScrolled(window.scrollY > 420)

      const node = buttonRef.current
      if (!node) return
      const rect = node.getBoundingClientRect()
      const cx = rect.left + rect.width / 2
      const cy = rect.top + rect.height / 2

      // The button ignores pointer events while hidden, so hide it briefly for
      // the hit test to learn what is underneath it.
      node.style.visibility = 'hidden'
      const hit = document.elementFromPoint(cx, cy)
      node.style.visibility = ''

      let covers = false
      let cursor: Element | null = hit
      while (cursor && cursor !== document.body) {
        const tag = cursor.tagName.toLowerCase()
        if (tag === 'footer' || tag === 'header' || cursor.getAttribute('data-fab-avoid') === 'true') {
          covers = true
          break
        }
        const styles = window.getComputedStyle(cursor)
        const radius = Number.parseFloat(styles.borderTopLeftRadius || '0')
        const hasSurface = styles.backgroundColor !== 'rgba(0, 0, 0, 0)' && styles.backgroundColor !== 'transparent'
        const hasBorder = styles.borderTopWidth !== '0px' && styles.borderTopColor !== 'rgba(0, 0, 0, 0)'
        if (radius >= 12 && (hasSurface || hasBorder)) {
          covers = true
          break
        }
        cursor = cursor.parentElement
      }

      setBlocked(covers)
    }

    const schedule = () => {
      if (!frame) frame = window.requestAnimationFrame(measure)
    }

    measure()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    return () => {
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      if (frame) window.cancelAnimationFrame(frame)
    }
  }, [])

  const link = settings?.whatsappNumber
    ? buildWhatsappLink(settings.whatsappNumber, 'مرحبًا أركان، عايزة أستفسر عن المنتجات.')
    : null
  if (!link) return null

  const shown = scrolled && !blocked

  return (
    <a
      ref={buttonRef}
      href={link}
      target="_blank"
      rel="noreferrer"
      aria-label="اطلبي على واتساب"
      className={`fixed bottom-5 left-4 z-40 inline-flex items-center gap-2 rounded-full bg-green-600 px-4 py-3 text-[0.78rem] font-bold text-white shadow-lift transition-all duration-300 hover:bg-green-700 ${
        shown ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-3 opacity-0'
      }`}
    >
      <MessageCircle className="h-4 w-4" />
      <span className="hidden sm:inline">اطلبي على واتساب</span>
    </a>
  )
}

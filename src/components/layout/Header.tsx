import { useEffect, useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { Menu, Moon, Phone, ShoppingBag, Sun, X } from 'lucide-react'
import { useSettings } from '@/hooks/queries'
import { useCartStore, cartCount } from '@/stores/cartStore'
import { useUiStore } from '@/stores/uiStore'
import { useThemeStore } from '@/stores/themeStore'
import { cn } from '@/lib/cn'

const links = [
  { to: '/', label: 'الرئيسية' },
  { to: '/products', label: 'المنتجات' },
  { to: '/bundles', label: 'الباقات' },
  { to: '/offers', label: 'العروض' },
  { to: '/about', label: 'عن أركان' },
  { to: '/contact', label: 'تواصل معنا' },
]

export function Header() {
  const [condensed, setCondensed] = useState(false)
  const { data: settings } = useSettings()
  const items = useCartStore((state) => state.items)
  const setCartOpen = useUiStore((state) => state.setCartOpen)
  const mobileMenuOpen = useUiStore((state) => state.mobileMenuOpen)
  const setMobileMenuOpen = useUiStore((state) => state.setMobileMenuOpen)
  const mode = useThemeStore((state) => state.mode)
  const toggleTheme = useThemeStore((state) => state.toggle)
  const count = cartCount(items)
  const [announcementClosed, setAnnouncementClosed] = useState(false)

  useEffect(() => {
    const onScroll = () => setCondensed(window.scrollY > 28)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <>
      {settings?.announcementEnabled && !announcementClosed ? (
        <div className="relative bg-charcoal text-cream">
          <div className="container-page flex items-center justify-center gap-3 py-2 text-center text-[0.72rem] sm:text-sm">
            <span className="hidden h-1.5 w-1.5 rounded-full bg-gold-400 sm:block" />
            <p className="leading-6">{settings.announcement}</p>
            <button
              onClick={() => setAnnouncementClosed(true)}
              aria-label="إغلاق الشريط"
              className="absolute left-3 rounded-full p-1 text-cream/70 transition-colors hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      ) : null}

      <header
        className={cn(
          'sticky top-0 z-40 border-b border-line/80 bg-bg/85 backdrop-blur-xl transition-[box-shadow,background-color] duration-300',
          condensed ? 'shadow-[0_10px_30px_-24px_rgba(20,30,25,0.55)]' : '',
        )}
      >
        <div
          className={cn(
            'container-page flex items-center justify-between gap-2 transition-[height] duration-300 sm:gap-3',
            condensed ? 'h-14 md:h-16' : 'h-16 md:h-[4.75rem]',
          )}
        >
          <Link to="/" className="flex shrink-0 items-center gap-2.5" aria-label={settings?.storeName ?? 'أركان'}>
            <img
              src="/logo-mark.png"
              alt={settings?.storeName ?? 'أركان'}
              width={48}
              height={48}
              className={cn(
                'shrink-0 object-contain drop-shadow-sm transition-all duration-300',
                condensed ? 'h-9 w-9 sm:h-10 sm:w-10' : 'h-9 w-9 sm:h-11 sm:w-11 md:h-12 md:w-12',
              )}
            />
            <span className="flex min-w-0 flex-col leading-tight">
              <span className="truncate font-display text-[1rem] font-extrabold text-fg sm:text-[1.05rem]">
                {settings?.storeName ?? 'أركان'}
              </span>
              <span className="hidden whitespace-nowrap text-[0.58rem] tracking-[0.18em] text-gold-700 dark:text-gold-400 min-[480px]:block">
                {settings?.tagline ?? 'Natural, Organic, Pure'}
              </span>
            </span>
          </Link>

          <nav className="hidden items-center gap-0.5 lg:flex">
            {links.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === '/'}
                className={({ isActive }) =>
                  cn(
                    'rounded-full px-3.5 py-2 text-[0.86rem] font-semibold transition-colors',
                    isActive
                      ? 'bg-green-600 text-white shadow-[0_8px_18px_-12px_rgba(53,96,79,0.9)]'
                      : 'text-fg-muted hover:bg-surface-2 hover:text-fg',
                  )
                }
              >
                {link.label}
              </NavLink>
            ))}
          </nav>

          <div className="flex shrink-0 items-center gap-1 sm:gap-1.5">
            {settings?.contactPhone ? (
              <a
                href={`tel:${settings.contactPhone}`}
                className="hidden items-center gap-2 rounded-full border border-line px-3.5 py-2 text-xs font-semibold text-fg transition-colors hover:border-green-600 hover:text-green-700 md:inline-flex"
              >
                <Phone className="h-3.5 w-3.5" />
                <span className="num">{settings.contactPhone}</span>
              </a>
            ) : null}
            <button
              onClick={toggleTheme}
              aria-label={mode === 'dark' ? 'الوضع الفاتح' : 'الوضع الليلي'}
              className="grid h-9 w-9 place-items-center rounded-full border border-line text-fg transition-colors hover:border-green-600 hover:text-green-700 sm:h-10 sm:w-10"
            >
              {mode === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
            <button
              onClick={() => setCartOpen(true)}
              data-cart-target className="relative inline-flex h-9 items-center gap-1.5 rounded-full bg-charcoal px-2.5 text-[0.82rem] font-semibold text-cream transition-colors hover:bg-ink-800 sm:h-10 sm:gap-2 sm:px-3.5"
            >
              <ShoppingBag className="h-4 w-4" />
              <span className="hidden sm:inline">السلة</span>
              <span className="num inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-gold-500 px-1 text-[0.68rem] font-bold text-ink-900">
                {count}
              </span>
            </button>
            <button
              onClick={() => setMobileMenuOpen(true)}
              aria-label="القائمة"
              className="grid h-9 w-9 place-items-center rounded-full border border-line text-fg sm:h-10 sm:w-10 lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </div>
        <div className="hidden border-t border-line/70 bg-surface/60 sm:block">
          <div className="container-page flex items-center justify-center gap-2 py-1.5 text-[0.7rem] text-fg-muted">
            <span className="h-1 w-1 rounded-full bg-green-500" />
            {settings?.deliveryNote ?? 'توصيل لكل المحافظات — رسوم ثابتة ٧٥ جنيهًا، ومجانية للطلبات فوق ٦٠٠ جنيه.'}
          </div>
        </div>
      </header>

      {mobileMenuOpen ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            aria-label="إغلاق القائمة"
            className="absolute inset-0 bg-ink-900/55"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="absolute inset-y-0 right-0 flex w-[84%] max-w-xs flex-col bg-bg p-5 shadow-lift">
            <div className="mb-6 flex items-center justify-between">
              <span className="font-display text-lg font-bold text-fg">القائمة</span>
              <button
                onClick={() => setMobileMenuOpen(false)}
                aria-label="إغلاق"
                className="rounded-full p-2 hover:bg-surface-2"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="flex flex-col gap-1">
              {links.map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  end={link.to === '/'}
                  onClick={() => setMobileMenuOpen(false)}
                  className={({ isActive }) =>
                    cn(
                      'rounded-2xl px-4 py-3 text-sm font-semibold transition-colors',
                      isActive ? 'bg-green-600 text-white' : 'text-fg-muted hover:bg-surface-2',
                    )
                  }
                >
                  {link.label}
                </NavLink>
              ))}
            </nav>
            <div className="mt-auto space-y-2 rounded-2xl bg-surface p-4 text-[0.72rem] leading-6 text-fg-muted">
              <p className="font-semibold text-fg">الطلب عبر واتساب</p>
              <p className="num">{settings?.contactPhone}</p>
              <p>{settings?.deliveryNote}</p>
            </div>
          </div>
        </div>
      ) : null}
    </>
  )
}

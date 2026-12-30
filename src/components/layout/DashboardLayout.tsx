import { NavLink, Outlet, Navigate, useNavigate } from 'react-router-dom'
import {
  BarChart3,
  Moon,
  Sun,
  Boxes,
  FolderTree,
  Gift,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Percent,
  Settings,
  Store,
  X,
} from 'lucide-react'
import { useState } from 'react'
import { useAuthStore } from '@/stores/authStore'
import { useThemeStore } from '@/stores/themeStore'
import { useSettings } from '@/hooks/queries'
import { cn } from '@/lib/cn'

const links = [
  { to: '/dashboard', label: 'نظرة عامة', icon: LayoutDashboard, end: true },
  { to: '/dashboard/products', label: 'المنتجات', icon: Package },
  { to: '/dashboard/categories', label: 'الأقسام', icon: FolderTree },
  { to: '/dashboard/bundles', label: 'الباقات', icon: Gift },
  { to: '/dashboard/offers', label: 'العروض', icon: Percent },
  { to: '/dashboard/orders', label: 'الطلبات', icon: Boxes },
  { to: '/dashboard/content', label: 'محتوى الصفحة', icon: Store },
  { to: '/dashboard/analytics', label: 'التحليلات', icon: BarChart3 },
  { to: '/dashboard/settings', label: 'الإعدادات', icon: Settings },
]

export function DashboardLayout() {
  const user = useAuthStore((state) => state.user)
  const logout = useAuthStore((state) => state.logout)
  const { data: settings } = useSettings()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const mode = useThemeStore((state) => state.mode)
  const toggleTheme = useThemeStore((state) => state.toggle)

  if (!user) return <Navigate to="/dashboard/login" replace />

  const nav = (
    <nav className="flex flex-col gap-1">
      {links.map((link) => (
        <NavLink
          key={link.to}
          to={link.to}
          end={link.end}
          onClick={() => setOpen(false)}
          className={({ isActive }) =>
            cn(
              'flex items-center gap-2.5 rounded-2xl px-3 py-2.5 text-sm transition-colors',
              isActive ? 'bg-surface/10 text-white' : 'text-cream/65 hover:bg-surface/5 hover:text-white',
            )
          }
        >
          <link.icon className="h-4 w-4" />
          {link.label}
        </NavLink>
      ))}
    </nav>
  )

  return (
    <div className="min-h-screen bg-bg">
      <aside className="fixed inset-y-0 right-0 z-30 hidden w-64 flex-col bg-ink-800 p-4 lg:flex">
        <div className="mb-6 flex items-center gap-2 px-2">
          <img src={settings?.logoUrl ?? '/logo.jpg'} alt="أركان" className="h-10 w-10 rounded-full object-cover ring-1 ring-gold-500/40" />
          <div>
            <p className="font-display text-sm font-bold text-cream">لوحة تحكم أركان</p>
            <p className="text-[0.6rem] text-cream/50">إدارة المتجر</p>
          </div>
        </div>
        {nav}
        <div className="mt-auto space-y-2 px-1">
          <NavLink to="/" className="flex items-center gap-2 rounded-2xl px-3 py-2 text-xs text-cream/60 hover:bg-surface/5 hover:text-white">
            <Store className="h-4 w-4" /> عرض المتجر
          </NavLink>
          <button
            onClick={() => {
              logout()
              navigate('/dashboard/login')
            }}
            className="flex w-full items-center gap-2 rounded-2xl px-3 py-2 text-xs text-cream/60 hover:bg-surface/5 hover:text-white"
          >
            <LogOut className="h-4 w-4" /> تسجيل الخروج
          </button>
        </div>
      </aside>

      <div className="lg:mr-64">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-3 border-b border-line bg-bg/90 px-4 backdrop-blur lg:px-8">
          <button onClick={() => setOpen(true)} className="rounded-full p-2 text-fg lg:hidden" aria-label="القائمة">
            <Menu className="h-5 w-5" />
          </button>
          <p className="text-sm font-semibold text-fg">مرحبًا، {user.name}</p>
          <div className="flex items-center gap-2">
            <button
              onClick={toggleTheme}
              aria-label="تبديل الوضع"
              className="grid h-9 w-9 place-items-center rounded-full border border-line text-fg transition-colors hover:border-green-600 hover:text-green-700"
            >
              {mode === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
            <span className="rounded-full bg-cream px-3 py-1 text-[0.65rem] text-fg-muted dark:bg-surface-2">بيانات تجريبية</span>
          </div>
        </header>

        {open ? (
          <div className="fixed inset-0 z-40 lg:hidden">
            <button className="absolute inset-0 bg-ink-900/50" onClick={() => setOpen(false)} aria-label="إغلاق" />
            <div className="absolute inset-y-0 right-0 w-72 bg-ink-800 p-4">
              <div className="mb-6 flex items-center justify-between">
                <span className="font-display text-sm font-bold text-cream">لوحة تحكم أركان</span>
                <button onClick={() => setOpen(false)} className="rounded-full p-2 text-cream/70">
                  <X className="h-5 w-5" />
                </button>
              </div>
              {nav}
            </div>
          </div>
        ) : null}

        <main className="p-4 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

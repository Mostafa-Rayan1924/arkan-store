import { Link } from 'react-router-dom'
import { Boxes, Gift, Package, Percent } from 'lucide-react'
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { useAnalytics, useBundles, useCategories, useOffers, useProducts } from '@/hooks/queries'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { StatCard } from '@/components/ui/StatCard'
import { formatNumber } from '@/lib/format'

export function OverviewPage() {
  const { data: products = [] } = useProducts({ includeInactive: true })
  const { data: categories = [] } = useCategories()
  const { data: bundles = [] } = useBundles(true)
  const { data: offers = [] } = useOffers(true)
  const { data: analytics } = useAnalytics()
  useDocumentTitle('نظرة عامة | لوحة تحكم أركان')

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-fg">نظرة عامة</h1>
          <p className="text-xs text-fg-soft">كل الأرقام تجريبية لمرحلة الـ Frontend.</p>
        </div>
        <Link to="/dashboard/products" className="text-xs font-semibold text-green-700 hover:underline">
          إدارة المنتجات ←
        </Link>
      </header>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="المنتجات" value={formatNumber(products.length)} hint={`${products.filter((p) => p.isActive).length} نشط`} icon={<Package className="h-4 w-4" />} />
        <StatCard label="الأقسام" value={formatNumber(categories.length)} icon={<Boxes className="h-4 w-4" />} />
        <StatCard label="الباقات" value={formatNumber(bundles.length)} hint={`${bundles.filter((b) => b.isActive).length} نشطة`} icon={<Gift className="h-4 w-4" />} />
        <StatCard label="العروض النشطة" value={formatNumber(offers.filter((o) => o.isActive).length)} icon={<Percent className="h-4 w-4" />} />
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="زيارات (١٤ يوم)" value={formatNumber(analytics?.visits ?? 0)} tone="gold" />
        <StatCard label="ضغطات واتساب" value={formatNumber(analytics?.whatsappClicks ?? 0)} />
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.6fr_1fr]">
        <section className="rounded-[1.5rem] border border-line bg-surface p-4">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-fg">حركة الزيارات</h2>
            <span className="text-[0.65rem] text-fg-soft">بيانات تجريبية</span>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={analytics?.series ?? []} margin={{ top: 6, right: 8, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="visits" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#5BAA8B" stopOpacity={0.45} />
                    <stop offset="100%" stopColor="#5BAA8B" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="4 4" stroke="#EDE4CE" vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 10, fill: '#6B7681' }} axisLine={false} tickLine={false} reversed />
                <YAxis tick={{ fontSize: 10, fill: '#6B7681' }} axisLine={false} tickLine={false} orientation="right" width={36} />
                <Tooltip
                  contentStyle={{ borderRadius: 16, border: '1px solid #EDE4CE', fontSize: 12, direction: 'rtl' }}
                  labelStyle={{ color: '#232A33' }}
                />
                <Area type="monotone" dataKey="visits" name="زيارات" stroke="#3F7D66" strokeWidth={2} fill="url(#visits)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="rounded-[1.5rem] border border-line bg-surface p-4">
          <h2 className="mb-3 text-sm font-semibold text-fg">الأكثر مشاهدة</h2>
          <ul className="space-y-2">
            {(analytics?.topViewed ?? []).map((item) => (
              <li key={item.productId} className="flex items-center justify-between gap-2 text-xs">
                <span className="line-clamp-1 text-fg-muted">{item.name}</span>
                <span className="num shrink-0 text-fg-soft">{formatNumber(item.views)}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>

    </div>
  )
}

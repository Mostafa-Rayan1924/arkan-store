import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { useAnalytics } from '@/hooks/queries'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { StatCard } from '@/components/ui/StatCard'
import { formatNumber, formatPrice } from '@/lib/format'

export function AnalyticsAdminPage() {
  const { data: analytics } = useAnalytics()
  useDocumentTitle('التحليلات | لوحة تحكم أركان')

  return (
    <div className="space-y-5">
      <header>
        <h1 className="text-xl font-bold text-ink-800">التحليلات</h1>
        <p className="text-xs text-charcoal-400">بيانات تجريبية بالكامل — لا تعكس زيارات حقيقية.</p>
      </header>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="زيارات" value={formatNumber(analytics?.visits ?? 0)} tone="green" />
        <StatCard label="مشاهدة منتجات" value={formatNumber(analytics?.productViews ?? 0)} />
        <StatCard label="ضغطات واتساب" value={formatNumber(analytics?.whatsappClicks ?? 0)} tone="gold" />
        <StatCard label="مبيعات (تجريبي)" value={formatPrice(analytics?.revenue ?? 0)} tone="dark" />
      </div>

      <section className="rounded-[1.5rem] border border-cream-200 bg-white p-4">
        <h2 className="mb-3 text-sm font-semibold text-ink-800">الزيارات آخر ١٤ يوم</h2>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={analytics?.series ?? []}>
              <CartesianGrid strokeDasharray="4 4" stroke="#EDE4CE" vertical={false} />
              <XAxis dataKey="label" tick={{ fontSize: 10, fill: '#6B7681' }} axisLine={false} tickLine={false} reversed />
              <YAxis tick={{ fontSize: 10, fill: '#6B7681' }} axisLine={false} tickLine={false} orientation="right" width={36} />
              <Tooltip contentStyle={{ borderRadius: 16, border: '1px solid #EDE4CE', fontSize: 12, direction: 'rtl' }} />
              <Bar dataKey="visits" name="زيارات" fill="#5BAA8B" radius={[8, 8, 0, 0]} />
              <Bar dataKey="whatsappClicks" name="واتساب" fill="#B6803B" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      <div className="grid gap-4 lg:grid-cols-3">
        {[
          { title: 'الأكثر مشاهدة', rows: (analytics?.topViewed ?? []).map((item) => [item.name, formatNumber(item.views)]) },
          { title: 'الأكثر طلبًا', rows: (analytics?.topOrdered ?? []).map((item) => [item.name, formatNumber(item.orders)]) },
          { title: 'أكثر الأقسام زيارة', rows: (analytics?.topCategories ?? []).map((item) => [item.name, formatNumber(item.visits)]) },
        ].map((block) => (
          <section key={block.title} className="rounded-[1.5rem] border border-cream-200 bg-white p-4">
            <h2 className="mb-2 text-sm font-semibold text-ink-800">{block.title}</h2>
            <ul className="space-y-2 text-xs">
              {block.rows.length === 0 ? <li className="text-charcoal-400">لا توجد بيانات</li> : null}
              {block.rows.map(([name, value]) => (
                <li key={name} className="flex items-center justify-between gap-2">
                  <span className="line-clamp-1 text-charcoal-600">{name}</span>
                  <span className="num text-charcoal-400">{value}</span>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  )
}

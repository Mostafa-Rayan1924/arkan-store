import { Link } from 'react-router-dom'
import { Boxes, Gift, Package, Percent, TrendingUp } from 'lucide-react'
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { useAnalytics, useBundles, useCategories, useOffers, useOrders, useProducts } from '@/hooks/queries'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { StatCard } from '@/components/ui/StatCard'
import { Badge } from '@/components/ui/Badge'
import { formatDateTime, formatNumber, formatPrice } from '@/lib/format'
import { orderStatusLabel, orderStatusTone } from './statuses'

export function OverviewPage() {
  const { data: products = [] } = useProducts({ includeInactive: true })
  const { data: categories = [] } = useCategories()
  const { data: bundles = [] } = useBundles(true)
  const { data: offers = [] } = useOffers(true)
  const { data: orders = [] } = useOrders()
  const { data: analytics } = useAnalytics()
  useDocumentTitle('نظرة عامة | لوحة تحكم أركان')

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-ink-800">نظرة عامة</h1>
          <p className="text-xs text-charcoal-400">كل الأرقام تجريبية لمرحلة الـ Frontend.</p>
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
        <StatCard label="الطلبات التجريبية" value={formatNumber(orders.length)} tone="dark" icon={<Boxes className="h-4 w-4" />} />
        <StatCard label="إجمالي المبيعات (تجريبي)" value={formatPrice(analytics?.revenue ?? 0)} tone="green" icon={<TrendingUp className="h-4 w-4" />} />
        <StatCard label="زيارات (١٤ يوم)" value={formatNumber(analytics?.visits ?? 0)} tone="gold" />
        <StatCard label="ضغطات واتساب" value={formatNumber(analytics?.whatsappClicks ?? 0)} />
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.6fr_1fr]">
        <section className="rounded-[1.5rem] border border-cream-200 bg-white p-4">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-ink-800">حركة الزيارات</h2>
            <span className="text-[0.65rem] text-charcoal-400">بيانات تجريبية</span>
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

        <section className="rounded-[1.5rem] border border-cream-200 bg-white p-4">
          <h2 className="mb-3 text-sm font-semibold text-ink-800">الأكثر مشاهدة</h2>
          <ul className="space-y-2">
            {(analytics?.topViewed ?? []).map((item) => (
              <li key={item.productId} className="flex items-center justify-between gap-2 text-xs">
                <span className="line-clamp-1 text-charcoal-600">{item.name}</span>
                <span className="num shrink-0 text-charcoal-400">{formatNumber(item.views)}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <section className="rounded-[1.5rem] border border-cream-200 bg-white p-4">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-ink-800">أحدث الطلبات</h2>
          <Link to="/dashboard/orders" className="text-xs text-green-700 hover:underline">كل الطلبات ←</Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[560px] text-right text-xs">
            <thead className="text-charcoal-400">
              <tr>
                <th className="pb-2 font-medium">رقم الطلب</th>
                <th className="pb-2 font-medium">العميل</th>
                <th className="pb-2 font-medium">التاريخ</th>
                <th className="pb-2 font-medium">الإجمالي</th>
                <th className="pb-2 font-medium">الحالة</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-cream-200">
              {orders.slice(0, 5).map((order) => (
                <tr key={order.id}>
                  <td className="num py-2 font-semibold text-ink-800">{order.number}</td>
                  <td className="py-2 text-charcoal-600">{order.customer.name}</td>
                  <td className="py-2 text-charcoal-400">{formatDateTime(order.createdAt)}</td>
                  <td className="num py-2 text-charcoal-600">{formatPrice(order.totals.total)}</td>
                  <td className="py-2">
                    <Badge tone={orderStatusTone(order.status)}>{orderStatusLabel(order.status)}</Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-[0.65rem] text-charcoal-400">
          الطلبات التجريبية لا تأتي تلقائيًا من واتساب؛ تُضاف كنماذج لعرض تجربة الإدارة.
        </p>
      </section>
    </div>
  )
}

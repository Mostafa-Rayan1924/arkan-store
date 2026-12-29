import type { AnalyticsSummary } from '@/types'
import { DATA_SOURCE, request } from './httpClient'
import { getDb, withLatency } from '@/mocks/db'

/** Traffic is synthetic; orders and revenue are computed from the live mock orders. */
function buildTraffic(days: number) {
  const series = []
  for (let index = days - 1; index >= 0; index -= 1) {
    const date = new Date()
    date.setDate(date.getDate() - index)
    const seed = date.getDate() + date.getMonth() * 31
    const visits = 120 + ((seed * 37) % 180)
    series.push({
      label: new Intl.DateTimeFormat('ar-EG-u-nu-latn', { day: 'numeric', month: 'short' }).format(date),
      visits,
      productViews: Math.round(visits * (1.4 + ((seed % 7) / 20))),
      whatsappClicks: Math.round(visits * 0.11),
    })
  }
  return series
}

export const analyticsService = {
  async getSummary(): Promise<AnalyticsSummary> {
    if (DATA_SOURCE === 'api') return request<AnalyticsSummary>('/analytics')
    const db = getDb()
    const series = buildTraffic(14)
    const productViews = series.reduce((sum, point) => sum + point.productViews, 0)
    const visits = series.reduce((sum, point) => sum + point.visits, 0)
    const whatsappClicks = series.reduce((sum, point) => sum + point.whatsappClicks, 0)
    const activeOrders = db.orders.filter((order) => order.status !== 'cancelled')

    const topViewed = db.products.slice(0, 5).map((product, index) => ({
      productId: product.id,
      name: product.name,
      views: Math.max(40, Math.round(productViews / (index + 4))),
    }))

    const orderedCounts = new Map<string, number>()
    for (const order of activeOrders) {
      for (const item of order.items) {
        const product = db.products.find((candidate) => item.name.startsWith(candidate.name))
        if (!product) continue
        orderedCounts.set(product.id, (orderedCounts.get(product.id) ?? 0) + item.quantity)
      }
    }
    const topOrdered = [...orderedCounts.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([productId, orders]) => ({
        productId,
        name: db.products.find((product) => product.id === productId)?.name ?? '',
        orders,
      }))

    const topCategories = db.categories.map((category, index) => ({
      categoryId: category.id,
      name: category.name,
      visits: Math.max(30, Math.round(visits / (index + 5))),
    }))

    return withLatency({
      visits,
      productViews,
      whatsappClicks,
      orders: activeOrders.length,
      revenue: activeOrders.reduce((sum, order) => sum + order.totals.total, 0),
      topViewed,
      topOrdered,
      topCategories,
      series,
    })
  },
}

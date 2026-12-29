import type { Order, OrderStatus } from '@/types'
import { DATA_SOURCE, request } from './httpClient'
import { getDb, persist, withLatency } from '@/mocks/db'

export const ordersService = {
  async getAll(): Promise<Order[]> {
    if (DATA_SOURCE === 'api') return request<Order[]>('/orders')
    const orders = [...getDb().orders].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    )
    return withLatency(orders)
  },

  async getById(id: string): Promise<Order | null> {
    if (DATA_SOURCE === 'api') return request<Order>(`/orders/${id}`)
    return withLatency(getDb().orders.find((order) => order.id === id) ?? null)
  },

  async create(input: Omit<Order, 'id' | 'number' | 'createdAt' | 'updatedAt'>): Promise<Order> {
    if (DATA_SOURCE === 'api') {
      return request<Order>('/orders', { method: 'POST', body: JSON.stringify(input) })
    }
    const db = getDb()
    const timestamp = new Date().toISOString()
    const nextNumber = 1000 + db.orders.length + 1
    const order: Order = {
      ...input,
      id: `ord-${Date.now().toString(36)}`,
      number: `ARK-${nextNumber}`,
      createdAt: timestamp,
      updatedAt: timestamp,
    }
    db.orders = [order, ...db.orders]
    persist()
    return withLatency(order)
  },

  async updateStatus(id: string, status: OrderStatus): Promise<Order> {
    if (DATA_SOURCE === 'api') {
      return request<Order>(`/orders/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      })
    }
    const db = getDb()
    const index = db.orders.findIndex((order) => order.id === id)
    if (index === -1) throw new Error('الطلب غير موجود')
    const updated: Order = { ...db.orders[index], status, updatedAt: new Date().toISOString() }
    db.orders[index] = updated
    persist()
    return withLatency(updated)
  },

  async remove(id: string): Promise<void> {
    if (DATA_SOURCE === 'api') {
      await request<void>(`/orders/${id}`, { method: 'DELETE' })
      return
    }
    const db = getDb()
    db.orders = db.orders.filter((order) => order.id !== id)
    persist()
    await withLatency(null)
  },
}

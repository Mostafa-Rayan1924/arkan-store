import type { Category } from '@/types'
import { DATA_SOURCE, request } from './httpClient'
import { getDb, persist, withLatency } from '@/mocks/db'

export const categoriesService = {
  async getAll(): Promise<Category[]> {
    if (DATA_SOURCE === 'api') return request<Category[]>('/categories')
    const categories = [...getDb().categories].sort((a, b) => a.order - b.order)
    return withLatency(categories)
  },

  async getById(id: string): Promise<Category | null> {
    if (DATA_SOURCE === 'api') return request<Category>(`/categories/${id}`)
    return withLatency(getDb().categories.find((category) => category.id === id) ?? null)
  },

  async create(input: Omit<Category, 'id' | 'createdAt' | 'updatedAt'>): Promise<Category> {
    if (DATA_SOURCE === 'api') {
      return request<Category>('/categories', { method: 'POST', body: JSON.stringify(input) })
    }
    const db = getDb()
    const timestamp = new Date().toISOString()
    const category: Category = {
      ...input,
      id: `cat-${Date.now().toString(36)}`,
      createdAt: timestamp,
      updatedAt: timestamp,
    }
    db.categories = [...db.categories, category]
    persist()
    return withLatency(category)
  },

  async update(id: string, patch: Partial<Category>): Promise<Category> {
    if (DATA_SOURCE === 'api') {
      return request<Category>(`/categories/${id}`, { method: 'PATCH', body: JSON.stringify(patch) })
    }
    const db = getDb()
    const index = db.categories.findIndex((category) => category.id === id)
    if (index === -1) throw new Error('القسم غير موجود')
    const updated: Category = { ...db.categories[index], ...patch, updatedAt: new Date().toISOString() }
    db.categories[index] = updated
    persist()
    return withLatency(updated)
  },

  async remove(id: string): Promise<void> {
    if (DATA_SOURCE === 'api') {
      await request<void>(`/categories/${id}`, { method: 'DELETE' })
      return
    }
    const db = getDb()
    db.categories = db.categories.filter((category) => category.id !== id)
    persist()
    await withLatency(null)
  },
}

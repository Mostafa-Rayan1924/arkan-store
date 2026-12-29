import type { Bundle } from '@/types'
import { DATA_SOURCE, request } from './httpClient'
import { getDb, hydrateBundles, persist, withLatency } from '@/mocks/db'
import { isBundleActive } from '@/lib/pricing'

export const bundlesService = {
  async getAll(options: { includeInactive?: boolean } = {}): Promise<Bundle[]> {
    if (DATA_SOURCE === 'api') return request<Bundle[]>('/bundles')
    const db = getDb()
    const bundles = options.includeInactive
      ? db.bundles
      : db.bundles.filter((bundle) => isBundleActive(bundle))
    return withLatency(bundles)
  },

  async getBySlug(slug: string): Promise<Bundle | null> {
    if (DATA_SOURCE === 'api') return request<Bundle>(`/bundles/slug/${slug}`)
    return withLatency(getDb().bundles.find((bundle) => bundle.slug === slug) ?? null)
  },

  async getById(id: string): Promise<Bundle | null> {
    if (DATA_SOURCE === 'api') return request<Bundle>(`/bundles/${id}`)
    return withLatency(getDb().bundles.find((bundle) => bundle.id === id) ?? null)
  },

  async create(
    input: Omit<Bundle, 'id' | 'createdAt' | 'updatedAt' | 'originalTotalPrice'>,
  ): Promise<Bundle> {
    if (DATA_SOURCE === 'api') {
      return request<Bundle>('/bundles', { method: 'POST', body: JSON.stringify(input) })
    }
    const db = getDb()
    const timestamp = new Date().toISOString()
    const bundle: Bundle = {
      ...input,
      id: `bnd-${Date.now().toString(36)}`,
      originalTotalPrice: 0,
      createdAt: timestamp,
      updatedAt: timestamp,
    }
    db.bundles = hydrateBundles([...db.bundles, bundle], db.products)
    persist()
    return withLatency(bundle)
  },

  async update(id: string, patch: Partial<Bundle>): Promise<Bundle> {
    if (DATA_SOURCE === 'api') {
      return request<Bundle>(`/bundles/${id}`, { method: 'PATCH', body: JSON.stringify(patch) })
    }
    const db = getDb()
    const index = db.bundles.findIndex((bundle) => bundle.id === id)
    if (index === -1) throw new Error('الباقة غير موجودة')
    const updated: Bundle = { ...db.bundles[index], ...patch, updatedAt: new Date().toISOString() }
    const next = [...db.bundles]
    next[index] = updated
    db.bundles = hydrateBundles(next, db.products)
    persist()
    return withLatency(db.bundles[index])
  },

  async remove(id: string): Promise<void> {
    if (DATA_SOURCE === 'api') {
      await request<void>(`/bundles/${id}`, { method: 'DELETE' })
      return
    }
    const db = getDb()
    db.bundles = db.bundles.filter((bundle) => bundle.id !== id)
    persist()
    await withLatency(null)
  },
}

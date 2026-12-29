import type { Offer } from '@/types'
import { DATA_SOURCE, request } from './httpClient'
import { getDb, persist, withLatency } from '@/mocks/db'
import { isOfferActive } from '@/lib/pricing'

export const offersService = {
  async getAll(options: { includeInactive?: boolean } = {}): Promise<Offer[]> {
    if (DATA_SOURCE === 'api') return request<Offer[]>('/offers')
    const offers = getDb().offers
    return withLatency(
      options.includeInactive ? offers : offers.filter((offer) => isOfferActive(offer)),
    )
  },

  async create(input: Omit<Offer, 'id' | 'createdAt' | 'updatedAt'>): Promise<Offer> {
    if (DATA_SOURCE === 'api') {
      return request<Offer>('/offers', { method: 'POST', body: JSON.stringify(input) })
    }
    const db = getDb()
    const timestamp = new Date().toISOString()
    const offer: Offer = {
      ...input,
      id: `off-${Date.now().toString(36)}`,
      createdAt: timestamp,
      updatedAt: timestamp,
    }
    db.offers = [offer, ...db.offers]
    persist()
    return withLatency(offer)
  },

  async update(id: string, patch: Partial<Offer>): Promise<Offer> {
    if (DATA_SOURCE === 'api') {
      return request<Offer>(`/offers/${id}`, { method: 'PATCH', body: JSON.stringify(patch) })
    }
    const db = getDb()
    const index = db.offers.findIndex((offer) => offer.id === id)
    if (index === -1) throw new Error('العرض غير موجود')
    const updated: Offer = { ...db.offers[index], ...patch, updatedAt: new Date().toISOString() }
    db.offers[index] = updated
    persist()
    return withLatency(updated)
  },

  async remove(id: string): Promise<void> {
    if (DATA_SOURCE === 'api') {
      await request<void>(`/offers/${id}`, { method: 'DELETE' })
      return
    }
    const db = getDb()
    db.offers = db.offers.filter((offer) => offer.id !== id)
    persist()
    await withLatency(null)
  },
}

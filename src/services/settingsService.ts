import type { StoreSettings } from '@/types'
import { DATA_SOURCE, request } from './httpClient'
import { getDb, persist, withLatency } from '@/mocks/db'

export const settingsService = {
  async get(): Promise<StoreSettings> {
    if (DATA_SOURCE === 'api') return request<StoreSettings>('/settings')
    return withLatency(getDb().settings)
  },

  async update(patch: Partial<StoreSettings>): Promise<StoreSettings> {
    if (DATA_SOURCE === 'api') {
      return request<StoreSettings>('/settings', { method: 'PATCH', body: JSON.stringify(patch) })
    }
    const db = getDb()
    db.settings = { ...db.settings, ...patch }
    persist()
    return withLatency(db.settings)
  },
}

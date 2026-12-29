import type { Product, ProductListFilters } from '@/types'
import { DATA_SOURCE, request } from './httpClient'
import { getDb, persist, withLatency } from '@/mocks/db'
import { bestPrice, hasAvailableVariant } from '@/features/products/lib'

export interface ProductQuery extends ProductListFilters {
  includeInactive?: boolean
}

function applyFilters(products: Product[], query: ProductQuery): Product[] {
  let list = products.filter((product) => query.includeInactive || product.isActive)

  if (query.search?.trim()) {
    const term = query.search.trim()
    list = list.filter(
      (product) =>
        product.name.includes(term) ||
        product.description.includes(term) ||
        product.tags.some((tag) => tag.includes(term)),
    )
  }
  if (query.categoryId) {
    list = list.filter((product) => product.categoryId === query.categoryId)
  }
  if (query.featuredOnly) {
    list = list.filter((product) => product.isFeatured)
  }
  if (query.availability === 'in-stock') {
    list = list.filter((product) => hasAvailableVariant(product))
  }
  if (query.availability === 'out-of-stock') {
    list = list.filter((product) => !hasAvailableVariant(product))
  }

  switch (query.sort) {
    case 'price-asc':
      list = [...list].sort((a, b) => bestPrice(a) - bestPrice(b))
      break
    case 'price-desc':
      list = [...list].sort((a, b) => bestPrice(b) - bestPrice(a))
      break
    case 'featured':
      list = [...list].sort((a, b) => Number(b.isFeatured) - Number(a.isFeatured))
      break
    default:
      list = [...list].sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      )
  }
  return list
}

export const productsService = {
  async getAll(query: ProductQuery = {}): Promise<Product[]> {
    if (DATA_SOURCE === 'api') {
      const params = new URLSearchParams()
      if (query.categoryId) params.set('categoryId', query.categoryId)
      if (query.search) params.set('search', query.search)
      return request<Product[]>(`/products?${params.toString()}`)
    }
    return withLatency(applyFilters(getDb().products, query))
  },

  async getById(id: string): Promise<Product | null> {
    if (DATA_SOURCE === 'api') return request<Product>(`/products/${id}`)
    return withLatency(getDb().products.find((product) => product.id === id) ?? null)
  },

  async getBySlug(slug: string): Promise<Product | null> {
    if (DATA_SOURCE === 'api') return request<Product>(`/products/slug/${slug}`)
    return withLatency(getDb().products.find((product) => product.slug === slug) ?? null)
  },

  async create(input: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>): Promise<Product> {
    if (DATA_SOURCE === 'api') {
      return request<Product>('/products', { method: 'POST', body: JSON.stringify(input) })
    }
    const db = getDb()
    const timestamp = new Date().toISOString()
    const product: Product = {
      ...input,
      id: `prd-${Date.now().toString(36)}`,
      createdAt: timestamp,
      updatedAt: timestamp,
    }
    db.products = [product, ...db.products]
    persist()
    return withLatency(product)
  },

  async update(id: string, patch: Partial<Product>): Promise<Product> {
    if (DATA_SOURCE === 'api') {
      return request<Product>(`/products/${id}`, { method: 'PATCH', body: JSON.stringify(patch) })
    }
    const db = getDb()
    const index = db.products.findIndex((product) => product.id === id)
    if (index === -1) throw new Error('المنتج غير موجود')
    const updated: Product = { ...db.products[index], ...patch, updatedAt: new Date().toISOString() }
    db.products[index] = updated
    persist()
    return withLatency(updated)
  },

  async remove(id: string): Promise<void> {
    if (DATA_SOURCE === 'api') {
      await request<void>(`/products/${id}`, { method: 'DELETE' })
      return
    }
    const db = getDb()
    db.products = db.products.filter((product) => product.id !== id)
    persist()
    await withLatency(null)
  },
}

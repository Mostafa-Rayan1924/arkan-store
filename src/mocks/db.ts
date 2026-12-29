import type { Bundle, Category, Offer, Order, Product, StoreSettings } from '@/types'
import { seedCategories } from './data/categories'
import { seedProducts } from './data/products'
import { seedBundles } from './data/bundles'
import { seedOffers } from './data/offers'
import { seedOrders } from './data/orders'
import { seedSettings } from './data/settings'
import { bundleOriginalTotal, findVariant } from '@/features/bundles/lib'

const STORAGE_KEY = 'arkan-mock-db-v3'

export interface MockDb {
  products: Product[]
  categories: Category[]
  bundles: Bundle[]
  offers: Offer[]
  orders: Order[]
  settings: StoreSettings
}

export function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T
}

/** Fills bundle variant ids and the original total from the live product prices. */
export function hydrateBundles(bundles: Bundle[], products: Product[]): Bundle[] {
  return bundles.map((bundle) => {
    const items = bundle.items.map((item) => {
      const product = products.find((candidate) => candidate.id === item.productId)
      const variant = findVariant(product, item.variantId)
      return { ...item, variantId: variant?.id }
    })
    const next: Bundle = { ...bundle, items }
    return { ...next, originalTotalPrice: bundleOriginalTotal(next, products) }
  })
}

function freshDb(): MockDb {
  const products = clone(seedProducts)
  return {
    products,
    categories: clone(seedCategories),
    bundles: hydrateBundles(clone(seedBundles), products),
    offers: clone(seedOffers),
    orders: clone(seedOrders),
    settings: clone(seedSettings),
  }
}

let db: MockDb | null = null

export function getDb(): MockDb {
  if (db) return db
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as MockDb
      if (parsed.products && parsed.categories && parsed.settings) {
        db = parsed
        return db
      }
    }
  } catch {
    // corrupted storage falls back to a fresh seed
  }
  db = freshDb()
  persist()
  return db
}

export function persist(): void {
  if (!db) return
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(db))
  } catch {
    // storage can be full or blocked; the in-memory copy still works this session
  }
}

export function resetDb(): void {
  db = freshDb()
  persist()
}

/** Simulates the network so loading and error states are exercised in the demo. */
export function withLatency<T>(value: T, ms?: number): Promise<T> {
  const wait = ms ?? 140 + Math.random() * 180
  return new Promise((resolve) => {
    setTimeout(() => resolve(clone(value)), wait)
  })
}

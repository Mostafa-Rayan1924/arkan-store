import type { Bundle, Category, Offer, Order, Product, StoreSettings } from '@/types'
import { seedCategories } from './data/categories'
import { seedProducts } from './data/products'
import { seedBundles } from './data/bundles'
import { seedOffers } from './data/offers'
import { seedOrders } from './data/orders'
import { seedSettings } from './data/settings'
import { bundleOriginalTotal, findVariant } from '@/features/bundles/lib'
import type { Need, ProductReview } from '@/types'

const STORAGE_KEY = 'arkan-mock-db-v4'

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

/**
 * Demo reviews and ratings. Clearly labelled as sample data in the UI, and kept
 * out of src/mocks/data/products.ts so replacing them with real reviews is one file.
 */
const REVIEW_POOL: { author: string; rating: number; body: string }[] = [
  { author: 'منى ع.', rating: 5, body: 'المنتج وصل بسرعة والتغليف جميل، والريحة تحفة.' },
  { author: 'سارة م.', rating: 5, body: 'استخدمته أسبوع والفرق واضح، هطلب تاني أكيد.' },
  { author: 'هبة س.', rating: 4, body: 'حلو جدًا بس كنت عايزة حجم أكبر.' },
  { author: 'أمنية ف.', rating: 5, body: 'التعامل على واتساب سهل والرد سريع.' },
  { author: 'نور هـ.', rating: 4, body: 'ملمس خفيف ومش دسم، مناسب للاستخدام اليومي.' },
  { author: 'ريم خ.', rating: 5, body: 'ريحته هادية وثابتة، وبيخلي البشرة ناعمة.' },
]

function enrichProducts(products: Product[], categories: Category[]): Product[] {
  const bestSellers = new Set(['prd-body-lotion', 'prd-argan-oil', 'prd-shaan-gel', 'prd-hair-growth-blend', 'prd-argan-shampoo'])
  return products.map((product, index) => {
    const category = categories.find((candidate) => candidate.id === product.categoryId)
    const needs: Need[] = category?.need ? [category.need] : []
    const reviewCount = 12 + ((index * 37) % 140)
    const rating = Math.round((4.2 + ((index * 7) % 8) / 10) * 10) / 10
    const reviews: ProductReview[] = [0, 1, 2].map((offset) => {
      const source = REVIEW_POOL[(index + offset) % REVIEW_POOL.length]
      const date = new Date(Date.now() - (offset + 1) * 6 * 86_400_000 - index * 86_400_000).toISOString()
      return {
        id: `rev-${product.id}-${offset}`,
        author: source.author,
        rating: source.rating,
        body: source.body,
        date,
        verified: offset !== 2,
      }
    })
    return {
      ...product,
      needs,
      rating: Math.min(5, rating),
      reviewCount,
      reviews,
      isBestSeller: bestSellers.has(product.id),
    }
  })
}

function freshDb(): MockDb {
  const categories = clone(seedCategories)
  const products = enrichProducts(clone(seedProducts), categories)
  return {
    products,
    categories,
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

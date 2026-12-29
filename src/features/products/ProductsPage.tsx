import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Search, SlidersHorizontal } from 'lucide-react'
import { useCategories, useProducts } from '@/hooks/queries'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { ProductCard } from './ProductCard'
import { ProductCardSkeleton } from '@/components/ui/Skeleton'
import { EmptyState } from '@/components/ui/EmptyState'
import { Button } from '@/components/ui/Button'
import { cn } from '@/lib/cn'
import { formatNumber } from '@/lib/format'
import type { ProductListFilters } from '@/types'

const sortOptions: { value: NonNullable<ProductListFilters['sort']>; label: string }[] = [
  { value: 'newest', label: 'الأحدث' },
  { value: 'price-asc', label: 'الأقل سعرًا' },
  { value: 'price-desc', label: 'الأعلى سعرًا' },
  { value: 'featured', label: 'المميزة أولًا' },
]

export function ProductsPage() {
  const [params, setParams] = useSearchParams()
  const { data: categories = [] } = useCategories()
  const categorySlug = params.get('category') ?? ''
  const [search, setSearch] = useState(params.get('q') ?? '')
  const sort = (params.get('sort') as ProductListFilters['sort']) ?? 'newest'
  const availability = (params.get('availability') as ProductListFilters['availability']) ?? 'all'
  const featuredOnly = params.get('featured') === '1'
  useDocumentTitle('المنتجات | أركان', 'كل منتجات أركان الطبيعية: زيوت، خلطات، عناية بالشعر والبشرة والجسم.')

  const category = categories.find((item) => item.slug === categorySlug)
  const query = useMemo(
    () => ({
      search,
      categoryId: category?.id,
      sort,
      availability,
      featuredOnly,
    }),
    [search, category?.id, sort, availability, featuredOnly],
  )
  const { data: products = [], isLoading } = useProducts(query)

  const update = (key: string, value: string) => {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    setParams(next, { replace: true })
  }

  return (
    <div className="container-page py-10">
      <header className="space-y-2">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-700">المتجر</p>
        <h1 className="text-2xl font-bold text-ink-800 sm:text-3xl">{category ? category.name : 'كل المنتجات'}</h1>
        <p className="max-w-2xl text-sm leading-7 text-charcoal-500">
          {category?.description ?? 'اختاري من منتجات أركان الطبيعية، وحددي الحجم أو النوع المناسب قبل الإضافة للسلة.'}
        </p>
      </header>

      <div className="mt-6 space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-charcoal-400" />
            <input
              value={search}
              onChange={(event) => {
                setSearch(event.target.value)
                update('q', event.target.value)
              }}
              placeholder="ابحثي باسم المنتج..."
              className="h-12 w-full rounded-full border border-charcoal/15 bg-white pr-11 pl-4 text-sm outline-none transition-colors focus:border-green-600"
            />
          </div>
          <div className="flex items-center gap-2">
            <div className="relative">
              <SlidersHorizontal className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-charcoal-400" />
              <select
                value={sort}
                onChange={(event) => update('sort', event.target.value)}
                className="h-12 appearance-none rounded-full border border-charcoal/15 bg-white pr-10 pl-4 text-sm outline-none focus:border-green-600"
              >
                {sortOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
            <select
              value={availability}
              onChange={(event) => update('availability', event.target.value)}
              className="h-12 appearance-none rounded-full border border-charcoal/15 bg-white px-4 text-sm outline-none focus:border-green-600"
            >
              <option value="all">الكل</option>
              <option value="in-stock">المتوفر</option>
              <option value="out-of-stock">غير المتوفر</option>
            </select>
          </div>
        </div>

        <div className="scroll-x-hide -mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
          <button
            onClick={() => update('category', '')}
            className={cn(
              'shrink-0 rounded-full border px-4 py-2 text-xs font-medium transition-colors',
              !categorySlug
                ? 'border-green-600 bg-green-600 text-white'
                : 'border-charcoal/15 bg-white text-charcoal-500 hover:border-green-600',
            )}
          >
            كل الأقسام
          </button>
          {categories
            .filter((item) => item.isVisible)
            .map((item) => (
              <button
                key={item.id}
                onClick={() => update('category', item.slug)}
                className={cn(
                  'shrink-0 rounded-full border px-4 py-2 text-xs font-medium transition-colors',
                  categorySlug === item.slug
                    ? 'border-green-600 bg-green-600 text-white'
                    : 'border-charcoal/15 bg-white text-charcoal-500 hover:border-green-600',
                )}
              >
                {item.name}
              </button>
            ))}
        </div>
      </div>

      <p className="mt-5 text-xs text-charcoal-400">{formatNumber(products.length)} منتج</p>

      {isLoading ? (
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, index) => (
            <ProductCardSkeleton key={index} />
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="mt-6">
          <EmptyState
            title="مفيش منتجات بالفلتر ده"
            description="جرّبي تغيير البحث أو القسم، أو شوفي كل المنتجات."
            action={
              <Button
                variant="outline"
                onClick={() => {
                  setSearch('')
                  setParams(new URLSearchParams(), { replace: true })
                }}
              >
                مسح الفلاتر
              </Button>
            }
          />
        </div>
      ) : (
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {products.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              categoryName={categories.find((item) => item.id === product.categoryId)?.name}
            />
          ))}
        </div>
      )}
    </div>
  )
}

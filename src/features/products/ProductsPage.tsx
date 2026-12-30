import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Filter, Search, SlidersHorizontal, X } from 'lucide-react'
import { useCategories, useOffers, useProducts } from '@/hooks/queries'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { ProductCard } from './ProductCard'
import { ProductCardSkeleton } from '@/components/ui/Skeleton'
import { EmptyState } from '@/components/ui/EmptyState'
import { Button } from '@/components/ui/Button'
import { Drawer } from '@/components/ui/Drawer'
import { cn } from '@/lib/cn'
import { formatNumber, formatPrice } from '@/lib/format'
import type { ProductListFilters } from '@/types'

const sortOptions: { value: NonNullable<ProductListFilters['sort']>; label: string }[] = [
  { value: 'newest', label: 'الأحدث' },
  { value: 'price-asc', label: 'الأقل سعرًا' },
  { value: 'price-desc', label: 'الأعلى سعرًا' },
  { value: 'featured', label: 'المميزة أولًا' },
]

const needFilters = [
  { value: 'skin', label: 'بشرة' },
  { value: 'hair', label: 'شعر' },
  { value: 'body', label: 'جسم' },
  { value: 'bath', label: 'حمام مغربي' },
] as const

const priceBands = [
  { value: '0-100', label: 'أقل من ١٠٠ ج', min: 0, max: 100 },
  { value: '100-200', label: '١٠٠ – ٢٠٠ ج', min: 100, max: 200 },
  { value: '200-300', label: '٢٠٠ – ٣٠٠ ج', min: 200, max: 300 },
  { value: '300+', label: 'أكثر من ٣٠٠ ج', min: 300, max: Infinity },
] as const

export function ProductsPage() {
  const [params, setParams] = useSearchParams()
  const { data: categories = [] } = useCategories()
  const { data: offers = [] } = useOffers()
  const [search, setSearch] = useState(params.get('q') ?? '')
  const [filtersOpen, setFiltersOpen] = useState(false)

  const categorySlug = params.get('category') ?? ''
  const need = params.get('need') ?? ''
  const sort = (params.get('sort') as ProductListFilters['sort']) ?? 'newest'
  const availability = (params.get('availability') as ProductListFilters['availability']) ?? 'all'
  const price = params.get('price') ?? ''
  const offersOnly = params.get('offers') === '1'
  useDocumentTitle('المنتجات | أركان', 'كل منتجات أركان الطبيعية: زيوت، خلطات، عناية بالشعر والبشرة والجسم.')

  const category = categories.find((item) => item.slug === categorySlug)
  const query = useMemo(
    () => ({
      search,
      categoryId: category?.id,
      sort,
      availability,
      featuredOnly: false,
    }),
    [search, category?.id, sort, availability],
  )
  const { data: products = [], isLoading } = useProducts(query)

  const offerProductIds = useMemo(
    () =>
      new Set(
        offers
          .filter((offer) => offer.appliesTo === 'product')
          .flatMap((offer) => offer.targetIds),
      ),
    [offers],
  )

  const visible = useMemo(() => {
    let list = products
    if (need) list = list.filter((product) => product.needs.includes(need as never))
    if (offersOnly) list = list.filter((product) => offerProductIds.has(product.id) || (product.variants[0]?.compareAtPrice ?? 0) > 0)
    if (price) {
      const band = priceBands.find((item) => item.value === price)
      if (band) {
        list = list.filter((product) => {
          const values = product.variants.map((variant) => variant.price).filter((value) => value > 0)
          if (values.length === 0) return false
          const lowest = Math.min(...values)
          return lowest >= band.min && lowest < band.max
        })
      }
    }
    return list
  }, [products, need, offersOnly, offerProductIds, price])

  const update = (key: string, value: string) => {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    setParams(next, { replace: true })
  }

  const activeCount = [categorySlug, need, price, offersOnly ? '1' : '', availability !== 'all' ? availability : ''].filter(Boolean).length

  const filterBody = (
    <div className="space-y-6">
      <div>
        <p className="mb-2 text-xs font-bold text-fg">المحتاج</p>
        <div className="flex flex-wrap gap-2">
          {needFilters.map((item) => (
            <button
              key={item.value}
              onClick={() => update('need', need === item.value ? '' : item.value)}
              className={cn(
                'rounded-full border px-3.5 py-2 text-xs font-semibold transition-colors',
                need === item.value
                  ? 'border-green-600 bg-green-600 text-white'
                  : 'border-line bg-surface text-fg-muted hover:border-green-500',
              )}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <div>
        <p className="mb-2 text-xs font-bold text-fg">القسم</p>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => update('category', '')}
            className={cn(
              'rounded-full border px-3.5 py-2 text-xs font-semibold transition-colors',
              !categorySlug ? 'border-green-600 bg-green-600 text-white' : 'border-line bg-surface text-fg-muted hover:border-green-500',
            )}
          >
            كل الأقسام
          </button>
          {categories
            .filter((item) => item.isVisible)
            .map((item) => (
              <button
                key={item.id}
                onClick={() => update('category', categorySlug === item.slug ? '' : item.slug)}
                className={cn(
                  'rounded-full border px-3.5 py-2 text-xs font-semibold transition-colors',
                  categorySlug === item.slug
                    ? 'border-green-600 bg-green-600 text-white'
                    : 'border-line bg-surface text-fg-muted hover:border-green-500',
                )}
              >
                {item.name}
              </button>
            ))}
        </div>
      </div>

      <div>
        <p className="mb-2 text-xs font-bold text-fg">السعر</p>
        <div className="grid grid-cols-2 gap-2">
          {priceBands.map((band) => (
            <button
              key={band.value}
              onClick={() => update('price', price === band.value ? '' : band.value)}
              className={cn(
                'rounded-xl border px-3 py-2 text-[0.72rem] font-semibold transition-colors',
                price === band.value
                  ? 'border-green-600 bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-200'
                  : 'border-line bg-surface text-fg-muted hover:border-green-500',
              )}
            >
              {band.label}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        <p className="text-xs font-bold text-fg">عروض وتوفر</p>
        <label className="flex items-center gap-2 rounded-xl border border-line bg-surface px-3 py-2.5 text-xs text-fg-muted">
          <input type="checkbox" checked={offersOnly} onChange={(event) => update('offers', event.target.checked ? '1' : '')} />
          عليها خصم أو عرض
        </label>
        <div className="flex gap-2">
          {[
            { value: 'all', label: 'الكل' },
            { value: 'in-stock', label: 'متوفر' },
            { value: 'out-of-stock', label: 'غير متوفر' },
          ].map((option) => (
            <button
              key={option.value}
              onClick={() => update('availability', option.value === 'all' ? '' : option.value)}
              className={cn(
                'flex-1 rounded-xl border px-2 py-2 text-[0.7rem] font-semibold transition-colors',
                availability === option.value
                  ? 'border-green-600 bg-green-600 text-white'
                  : 'border-line bg-surface text-fg-muted hover:border-green-500',
              )}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      <Button
        variant="outline"
        className="w-full"
        onClick={() => {
          setSearch('')
          setParams(new URLSearchParams(), { replace: true })
          setFiltersOpen(false)
        }}
      >
        مسح كل الفلاتر
      </Button>
    </div>
  )

  return (
    <div className="container-page py-8 md:py-10">
      <header className="space-y-2">
        <p className="text-[0.7rem] font-bold uppercase tracking-[0.22em] text-gold-700 dark:text-gold-400">المتجر</p>
        <h1 className="text-2xl font-extrabold text-fg sm:text-3xl">{category ? category.name : 'كل المنتجات'}</h1>
        <p className="max-w-2xl text-[0.84rem] leading-7 text-fg-muted">
          {category?.description ?? 'اختاري من منتجات أركان الطبيعية، وحددي الحجم أو النوع المناسب قبل الإضافة للسلة.'}
        </p>
      </header>

      <div className="mt-5 flex flex-col gap-2 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-fg-soft" />
          <input
            value={search}
            onChange={(event) => {
              setSearch(event.target.value)
              update('q', event.target.value)
            }}
            placeholder="ابحثي باسم المنتج..."
            className="h-12 w-full rounded-full border border-line bg-surface pr-11 pl-4 text-sm text-fg outline-none transition-colors placeholder:text-fg-soft focus:border-green-600"
          />
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setFiltersOpen(true)}
            className="inline-flex h-12 items-center gap-2 rounded-full border border-line bg-surface px-4 text-xs font-semibold text-fg lg:hidden"
          >
            <Filter className="h-4 w-4" /> فلاتر
            {activeCount > 0 ? (
              <span className="num grid h-5 min-w-5 place-items-center rounded-full bg-green-600 px-1 text-[0.62rem] text-white">
                {activeCount}
              </span>
            ) : null}
          </button>
          <div className="relative">
            <SlidersHorizontal className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-fg-soft" />
            <select
              value={sort}
              onChange={(event) => update('sort', event.target.value)}
              className="h-12 appearance-none rounded-full border border-line bg-surface pr-10 pl-4 text-xs font-semibold text-fg outline-none focus:border-green-600"
            >
              {sortOptions.map((option) => (
                <option key={option.value} value={option.value}>{option.label}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[16rem_1fr]">
        <aside className="hidden lg:block">
          <div className="sticky top-28 rounded-[1.4rem] border border-line bg-surface p-4">
            <div className="mb-4 flex items-center justify-between">
              <p className="text-sm font-bold text-fg">الفلاتر</p>
              {activeCount > 0 ? (
                <button
                  onClick={() => {
                    setSearch('')
                    setParams(new URLSearchParams(), { replace: true })
                  }}
                  className="text-[0.68rem] font-semibold text-green-700 hover:underline dark:text-green-400"
                >
                  مسح ({activeCount})
                </button>
              ) : null}
            </div>
            {filterBody}
          </div>
        </aside>

        <div>
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs text-fg-soft">{formatNumber(visible.length)} منتج</p>
            {activeCount > 0 ? (
              <div className="flex flex-wrap gap-1.5">
                {need ? (
                  <button onClick={() => update('need', '')} className="inline-flex items-center gap-1 rounded-full bg-green-100 px-2.5 py-1 text-[0.66rem] font-semibold text-green-800 dark:bg-green-900/40 dark:text-green-200">
                    {needFilters.find((item) => item.value === need)?.label} <X className="h-3 w-3" />
                  </button>
                ) : null}
                {price ? (
                  <button onClick={() => update('price', '')} className="inline-flex items-center gap-1 rounded-full bg-green-100 px-2.5 py-1 text-[0.66rem] font-semibold text-green-800 dark:bg-green-900/40 dark:text-green-200">
                    {priceBands.find((item) => item.value === price)?.label} <X className="h-3 w-3" />
                  </button>
                ) : null}
                {offersOnly ? (
                  <button onClick={() => update('offers', '')} className="inline-flex items-center gap-1 rounded-full bg-gold-100 px-2.5 py-1 text-[0.66rem] font-semibold text-gold-800 dark:bg-gold-700/30 dark:text-gold-200">
                    عليها عرض <X className="h-3 w-3" />
                  </button>
                ) : null}
              </div>
            ) : null}
          </div>

          {isLoading ? (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {Array.from({ length: 6 }).map((_, index) => <ProductCardSkeleton key={index} />)}
            </div>
          ) : visible.length === 0 ? (
            <EmptyState
              title="مفيش منتجات بالفلتر ده"
              description="جرّبي تغيير الفلاتر أو شوفي كل المنتجات."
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
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
              {visible.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  categoryName={categories.find((item) => item.id === product.categoryId)?.name}
                />
              ))}
            </div>
          )}
          <p className="mt-6 text-[0.7rem] leading-6 text-fg-soft">
            الأسعار بالجنيه المصري. التوصيل ٧٥ جنيهًا لكل المحافظات، ومجاني للطلبات فوق {formatPrice(600)}.
          </p>
        </div>
      </div>

      <Drawer open={filtersOpen} onClose={() => setFiltersOpen(false)} title="الفلاتر" side="left">
        {filterBody}
      </Drawer>
    </div>
  )
}

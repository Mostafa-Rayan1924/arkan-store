import { useBundles, useProducts } from '@/hooks/queries'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { BundleCard } from './BundleCard'
import { ProductCardSkeleton } from '@/components/ui/Skeleton'
import { EmptyState } from '@/components/ui/EmptyState'

export function BundlesPage() {
  const { data: bundles = [], isLoading } = useBundles()
  const { data: products = [] } = useProducts({ includeInactive: true })
  useDocumentTitle('الباقات | أركان', 'باقات أركان الموفرة: أكثر من منتج بسعر أقل.')

  return (
    <div className="container-page py-10">
      <header className="space-y-2">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-700">الباقات</p>
        <h1 className="text-2xl font-bold text-ink-800 sm:text-3xl">باقات أركان</h1>
        <p className="max-w-2xl text-sm leading-7 text-charcoal-500">
          باقات تجمع أكثر من منتج بسعر أقل. الباقات تظهر فقط خلال فترة العرض، وتُعاد مراجعة تاريخ العرض عند الإضافة
          للسلة وعند إتمام الطلب.
        </p>
      </header>

      {isLoading ? (
        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <ProductCardSkeleton key={index} />
          ))}
        </div>
      ) : bundles.length === 0 ? (
        <div className="mt-6">
          <EmptyState title="مفيش باقات متاحة حاليًا" description="تابعينا، الباقات بترجع قريب." />
        </div>
      ) : (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {bundles.map((bundle) => (
            <BundleCard key={bundle.id} bundle={bundle} products={products} />
          ))}
        </div>
      )}
    </div>
  )
}

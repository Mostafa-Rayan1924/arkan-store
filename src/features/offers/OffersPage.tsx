import { Link } from 'react-router-dom'
import { Percent, Truck } from 'lucide-react'
import { useOffers, useProducts } from '@/hooks/queries'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { EmptyState } from '@/components/ui/EmptyState'
import { formatDate, formatPrice } from '@/lib/format'

export function OffersPage() {
  const { data: offers = [], isLoading } = useOffers()
  const { data: products = [] } = useProducts({ includeInactive: true })
  useDocumentTitle('العروض | أركان', 'عروض أركان الحالية على المنتجات والباقات والتوصيل.')

  return (
    <div className="container-page py-10">
      <header className="space-y-2">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-700">العروض</p>
        <h1 className="text-2xl font-bold text-ink-800 sm:text-3xl">عروض أركان الحالية</h1>
        <p className="max-w-2xl text-sm leading-7 text-charcoal-500">
          العروض تُطبق تلقائيًا في السلة. كل عرض له تاريخ بداية ونهاية، والعروض المنتهية لا تظهر هنا ولا تُحسب.
        </p>
      </header>

      {isLoading ? (
        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="h-32 animate-pulse rounded-[1.5rem] bg-cream-200" />
          ))}
        </div>
      ) : offers.length === 0 ? (
        <div className="mt-6">
          <EmptyState title="مفيش عروض سارية حاليًا" description="تابعينا على واتساب لمعرفة العروض أول بأول." />
        </div>
      ) : (
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {offers.map((offer) => {
            const targetNames = offer.targetIds
              .map((id) => products.find((product) => product.id === id)?.name)
              .filter(Boolean)
            return (
              <article key={offer.id} className="rounded-[1.5rem] border border-cream-200 bg-white p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <h2 className="text-base font-semibold text-ink-800">{offer.name}</h2>
                    {offer.description ? (
                      <p className="text-xs leading-6 text-charcoal-400">{offer.description}</p>
                    ) : null}
                  </div>
                  <Badge tone="gold">
                    {offer.discountType === 'percent' ? <Percent className="h-3 w-3" /> : <Truck className="h-3 w-3" />}
                    {offer.discountType === 'percent'
                      ? `${offer.discountValue}%`
                      : offer.discountType === 'delivery-free'
                        ? 'توصيل مجاني'
                        : formatPrice(offer.discountValue)}
                  </Badge>
                </div>
                {targetNames.length > 0 ? (
                  <p className="mt-3 text-xs text-charcoal-500">يسري على: {targetNames.join('، ')}</p>
                ) : (
                  <p className="mt-3 text-xs text-charcoal-500">يسري على كل الطلبات</p>
                )}
                <p className="mt-1 text-[0.7rem] text-charcoal-400">
                  من {formatDate(offer.startDate)} إلى {formatDate(offer.endDate)}
                </p>
                <Link to="/products" className="mt-4 inline-block">
                  <Button variant="outline" size="sm">تسوقي العروض</Button>
                </Link>
              </article>
            )
          })}
        </div>
      )}
    </div>
  )
}

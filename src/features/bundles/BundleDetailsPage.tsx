import { Link, useParams } from 'react-router-dom'
import { ChevronLeft, Gift, ShoppingBag, Truck } from 'lucide-react'
import { toast } from 'sonner'
import { useBundles, useProducts } from '@/hooks/queries'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { useCartStore } from '@/stores/cartStore'
import { useUiStore } from '@/stores/uiStore'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { ProductImage } from '@/components/ui/ProductImage'
import { EmptyState } from '@/components/ui/EmptyState'
import { Skeleton } from '@/components/ui/Skeleton'
import { formatDate, formatPrice } from '@/lib/format'
import { isBundleActive } from '@/lib/pricing'
import { bundleContents, bundleOriginalTotal } from './lib'

export function BundleDetailsPage() {
  const { slug = '' } = useParams()
  const { data: bundles = [], isLoading } = useBundles(true)
  const { data: products = [] } = useProducts({ includeInactive: true })
  const addBundle = useCartStore((state) => state.addBundle)
  const setCartOpen = useUiStore((state) => state.setCartOpen)

  const bundle = bundles.find((item) => item.slug === slug)
  useDocumentTitle(bundle ? `${bundle.name} | أركان` : 'الباقة | أركان', bundle?.description)

  if (isLoading) {
    return (
      <div className="container-page grid gap-8 py-10 md:grid-cols-2">
        <Skeleton className="aspect-[4/3] w-full rounded-[2rem]" />
        <div className="space-y-4">
          <Skeleton className="h-8 w-2/3" />
          <Skeleton className="h-24 w-full" />
        </div>
      </div>
    )
  }

  if (!bundle) {
    return (
      <div className="container-page py-16">
        <EmptyState
          title="الباقة غير موجودة"
          action={
            <Link to="/bundles">
              <Button>كل الباقات</Button>
            </Link>
          }
        />
      </div>
    )
  }

  const contents = bundleContents(bundle, products)
  const original = bundleOriginalTotal(bundle, products)
  const saving = Math.max(0, original - bundle.bundlePrice)
  const active = isBundleActive(bundle)

  const handleAdd = () => {
    if (!active) {
      toast.error('الباقة مش متاحة حاليًا')
      return
    }
    addBundle(
      bundle,
      contents.map((entry) => ({
        name: entry.product.name,
        options: entry.variant.selectedOptions.map((selected) => {
          const group = entry.product.optionGroups.find((item) => item.id === selected.groupId)
          const value = group?.values.find((item) => item.id === selected.valueId)
          return { groupName: group?.name ?? '', valueLabel: value?.label ?? '' }
        }),
        quantity: entry.item.quantity,
      })),
      bundle.deliveryDiscount,
    )
    setCartOpen(true)
    toast.success('تمت إضافة الباقة للسلة')
  }

  return (
    <div className="container-page py-8">
      <nav className="mb-6 flex items-center gap-1 text-xs text-fg-soft">
        <Link to="/" className="hover:text-green-700">الرئيسية</Link>
        <ChevronLeft className="h-3 w-3" />
        <Link to="/bundles" className="hover:text-green-700">الباقات</Link>
        <ChevronLeft className="h-3 w-3" />
        <span className="text-fg-muted">{bundle.name}</span>
      </nav>

      <div className="grid gap-8 md:grid-cols-2">
        <ProductImage src={bundle.image || contents.find((entry) => entry.product.images[0])?.product.images[0] || '/products/instagram/DhVW5xlPhDP.jpg'} alt={bundle.name} className="aspect-[4/3] w-full rounded-[2rem] border border-line" />

        <div className="space-y-5">
          <div className="space-y-2">
            <Badge tone="gold">
              <Gift className="h-3 w-3" /> باقة
            </Badge>
            <h1 className="text-2xl font-bold leading-9 text-fg sm:text-3xl">{bundle.name}</h1>
            <p className="text-sm leading-7 text-fg-muted">{bundle.description}</p>
          </div>

          <div className="flex flex-wrap items-baseline gap-3">
            <span className="num text-2xl font-bold text-fg">{formatPrice(bundle.bundlePrice)}</span>
            {original > bundle.bundlePrice ? (
              <>
                <span className="num text-base text-fg-soft line-through">{formatPrice(original)}</span>
                <Badge tone="green">توفير {formatPrice(saving)}</Badge>
              </>
            ) : null}
          </div>

          <div className="rounded-2xl border border-line bg-surface p-4">
            <p className="mb-3 text-sm font-semibold text-fg">محتوى الباقة</p>
            <ul className="space-y-3">
              {contents.map((entry) => (
                <li key={entry.item.id} className="flex items-center gap-3">
                  <ProductImage
                    src={entry.variant.image ?? entry.product.images[0]}
                    alt={entry.product.name}
                    className="h-14 w-14 rounded-xl"
                  />
                  <div className="flex-1 text-xs">
                    <p className="font-semibold text-fg">{entry.product.name}</p>
                    <p className="text-fg-soft">
                      {entry.variant.selectedOptions
                        .map((selected) => {
                          const group = entry.product.optionGroups.find((item) => item.id === selected.groupId)
                          return group?.values.find((item) => item.id === selected.valueId)?.label ?? ''
                        })
                        .filter(Boolean)
                        .join(' · ')}
                      {entry.item.quantity > 1 ? ` × ${entry.item.quantity}` : ''}
                    </p>
                  </div>
                  <span className="num text-xs text-fg-muted">{formatPrice(entry.unitPrice)}</span>
                </li>
              ))}
            </ul>
          </div>

          {bundle.deliveryDiscount.mode !== 'none' ? (
            <p className="flex items-center gap-2 rounded-2xl bg-green-100/70 px-4 py-3 text-xs text-green-700">
              <Truck className="h-4 w-4" />
              {bundle.deliveryDiscount.mode === 'free'
                ? 'توصيل مجاني مع هذه الباقة'
                : `خصم على التوصيل بقيمة ${formatPrice(bundle.deliveryDiscount.value)}`}
            </p>
          ) : null}

          <p className="text-xs text-fg-soft">
            الباقة متاحة من {formatDate(bundle.startDate)} إلى {formatDate(bundle.endDate)}
          </p>

          <Button size="lg" className="w-full gap-2" onClick={handleAdd} disabled={!active}>
            <ShoppingBag className="h-4 w-4" />
            {active ? 'أضيفي الباقة للسلة' : 'الباقة غير متاحة حاليًا'}
          </Button>
        </div>
      </div>
    </div>
  )
}

import { Link } from 'react-router-dom'
import { ArrowLeft, ShoppingBag, Trash2 } from 'lucide-react'
import { useBundles, useProducts } from '@/hooks/queries'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { useCartStore } from '@/stores/cartStore'
import { useCartPricing } from './useCartPricing'
import { Button } from '@/components/ui/Button'
import { QuantityStepper } from '@/components/ui/QuantityStepper'
import { ProductImage } from '@/components/ui/ProductImage'
import { EmptyState } from '@/components/ui/EmptyState'
import { Badge } from '@/components/ui/Badge'
import { formatPrice } from '@/lib/format'
import { itemLabel } from '@/lib/pricing'
import { revalidateCart } from './lib'
import { useMemo } from 'react'

export function CartPage() {
  const items = useCartStore((state) => state.items)
  const setQuantity = useCartStore((state) => state.setQuantity)
  const removeItem = useCartStore((state) => state.removeItem)
  const clear = useCartStore((state) => state.clear)
  const replaceItems = useCartStore((state) => state.replaceItems)
  const { totals, lines, notes } = useCartPricing()
  const { data: products = [] } = useProducts({ includeInactive: true })
  const { data: bundles = [] } = useBundles(true)
  useDocumentTitle('سلة التسوق | أركان')

  const validation = useMemo(
    () => revalidateCart(items, products, bundles),
    [items, products, bundles],
  )
  const blocked = validation.blocked

  if (items.length === 0) {
    return (
      <div className="container-page py-16">
        <EmptyState
          title="سلتك فاضية"
          description="ابدئي من المنتجات أو الباقات."
          icon={<ShoppingBag className="h-10 w-10" />}
          action={
            <Link to="/products">
              <Button>تصفح المنتجات</Button>
            </Link>
          }
        />
      </div>
    )
  }

  return (
    <div className="container-page py-10">
      <h1 className="text-2xl font-bold text-ink-800 sm:text-3xl">سلة التسوق</h1>
      <p className="mt-1 text-sm text-charcoal-500">راجعي المنتجات والاختيارات قبل إتمام الطلب.</p>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <div className="space-y-3">
          {items.map((item) => {
            const line = lines.find((entry) => entry.itemId === item.id)
            const unavailable = item.snapshot.isAvailable === false
            return (
              <article
                key={item.id}
                className="flex gap-3 rounded-[1.5rem] border border-cream-200 bg-white p-3 sm:p-4"
              >
                <ProductImage
                  src={item.snapshot.image}
                  alt={item.snapshot.name}
                  className="h-24 w-24 shrink-0 rounded-2xl sm:h-28 sm:w-28"
                />
                <div className="flex flex-1 flex-col gap-1">
                  <div className="flex items-start justify-between gap-2">
                    <Link
                      to={item.kind === 'bundle' ? `/bundles/${item.snapshot.slug}` : `/products/${item.snapshot.slug}`}
                      className="text-sm font-semibold leading-6 text-ink-800 hover:text-green-700"
                    >
                      {itemLabel(item)}
                    </Link>
                    <button
                      onClick={() => removeItem(item.id)}
                      aria-label="حذف"
                      className="rounded-full p-1.5 text-charcoal-400 transition-colors hover:bg-danger-soft hover:text-danger"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                  {item.kind === 'bundle' ? (
                    <p className="text-[0.7rem] text-charcoal-400">
                      {item.snapshot.contents.map((entry) => entry.name).join(' + ')}
                    </p>
                  ) : null}
                  {unavailable ? <Badge tone="danger">غير متوفر حاليًا</Badge> : null}
                  <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-2">
                    <QuantityStepper
                      size="sm"
                      value={item.quantity}
                      onChange={(next) => setQuantity(item.id, next)}
                    />
                    <div className="text-right">
                      {line && line.discount > 0 ? (
                        <p className="num text-[0.7rem] text-green-700">خصم {formatPrice(line.discount)}</p>
                      ) : null}
                      <p className="num text-sm font-bold text-ink-800">
                        {formatPrice((line?.total ?? item.snapshot.price * item.quantity))}
                      </p>
                    </div>
                  </div>
                </div>
              </article>
            )
          })}

          <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
            <Link to="/products">
              <Button variant="ghost" className="gap-2">
                <ArrowLeft className="h-4 w-4" /> كملي التسوق
              </Button>
            </Link>
            <Button variant="ghost" className="text-danger" onClick={clear}>
              إفراغ السلة
            </Button>
          </div>
        </div>

        <aside className="h-fit space-y-4 rounded-[1.5rem] border border-cream-200 bg-white p-5 lg:sticky lg:top-24">
          <h2 className="text-base font-semibold text-ink-800">ملخص الطلب</h2>
          <dl className="space-y-2 text-sm">
            <div className="flex justify-between text-charcoal-500">
              <dt>إجمالي المنتجات</dt>
              <dd className="num">{formatPrice(totals.itemsSubtotal)}</dd>
            </div>
            {totals.productDiscount > 0 ? (
              <div className="flex justify-between text-green-700">
                <dt>خصم المنتجات</dt>
                <dd className="num">-{formatPrice(totals.productDiscount)}</dd>
              </div>
            ) : null}
            {totals.bundleSavings > 0 ? (
              <div className="flex justify-between text-green-700">
                <dt>وفّرتي في الباقات</dt>
                <dd className="num">{formatPrice(totals.bundleSavings)}</dd>
              </div>
            ) : null}
            <div className="flex justify-between text-charcoal-500">
              <dt>التوصيل</dt>
              <dd className="num">
                {totals.deliveryFee === 0 ? 'مجاني' : formatPrice(totals.deliveryFee)}
              </dd>
            </div>
            {totals.deliveryDiscount > 0 ? (
              <div className="flex justify-between text-green-700">
                <dt>خصم التوصيل</dt>
                <dd className="num">-{formatPrice(totals.deliveryDiscount)}</dd>
              </div>
            ) : null}
            <div className="flex justify-between border-t border-cream-200 pt-3 text-base font-bold text-ink-800">
              <dt>الإجمالي</dt>
              <dd className="num">{formatPrice(totals.total)}</dd>
            </div>
          </dl>

          {notes.length > 0 ? (
            <div className="space-y-1 rounded-2xl bg-green-100/70 p-3 text-[0.7rem] leading-5 text-green-700">
              {notes.map((note) => (
                <p key={note}>{note}</p>
              ))}
            </div>
          ) : null}

          {validation.changes.length > 0 ? (
            <div className="space-y-2 rounded-2xl bg-gold-100 p-3 text-[0.7rem] leading-5 text-gold-800">
              <p className="font-semibold">في تحديثات على السلة:</p>
              {validation.changes.map((change) => (
                <p key={`${change.itemId}-${change.kind}`}>
                  {change.name}:{' '}
                  {change.kind === 'price'
                    ? `السعر بقى ${formatPrice(change.to ?? 0)} بدل ${formatPrice(change.from ?? 0)}`
                    : change.kind === 'expired'
                      ? 'الباقة انتهت'
                      : 'غير متوفر حاليًا'}
                </p>
              ))}
              <Button size="sm" variant="outline" onClick={() => replaceItems(validation.items)}>
                تحديث السلة
              </Button>
            </div>
          ) : null}

          {blocked ? (
            <p className="rounded-2xl bg-danger-soft px-3 py-2 text-[0.7rem] leading-5 text-danger">
              فيه عناصر غير متوفرة. احذفيها أو استبدليها قبل إتمام الطلب.
            </p>
          ) : null}

          <Link to="/checkout" className="block">
            <Button size="lg" className="w-full" disabled={blocked}>
              إتمام الطلب
            </Button>
          </Link>
          <p className="text-center text-[0.68rem] leading-5 text-charcoal-400">
            التأكيد النهائي بيتم مع فريق أركان على واتساب.
          </p>
        </aside>
      </div>
    </div>
  )
}

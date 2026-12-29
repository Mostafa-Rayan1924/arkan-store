import { Link, useNavigate } from 'react-router-dom'
import { ShoppingBag, Trash2 } from 'lucide-react'
import { Drawer } from '@/components/ui/Drawer'
import { Button } from '@/components/ui/Button'
import { QuantityStepper } from '@/components/ui/QuantityStepper'
import { ProductImage } from '@/components/ui/ProductImage'
import { EmptyState } from '@/components/ui/EmptyState'
import { useUiStore } from '@/stores/uiStore'
import { useCartStore } from '@/stores/cartStore'
import { useCartPricing } from '@/features/cart/useCartPricing'
import { formatPrice } from '@/lib/format'
import { itemLabel } from '@/lib/pricing'

export function CartDrawer() {
  const open = useUiStore((state) => state.cartOpen)
  const setOpen = useUiStore((state) => state.setCartOpen)
  const items = useCartStore((state) => state.items)
  const setQuantity = useCartStore((state) => state.setQuantity)
  const removeItem = useCartStore((state) => state.removeItem)
  const { totals, notes } = useCartPricing()
  const navigate = useNavigate()

  return (
    <Drawer
      open={open}
      onClose={() => setOpen(false)}
      title="سلة التسوق"
      footer={
        items.length > 0 ? (
          <div className="space-y-3">
            <div className="flex items-center justify-between text-sm text-charcoal-500">
              <span>الإجمالي</span>
              <span className="num text-lg font-bold text-ink-800">{formatPrice(totals.total)}</span>
            </div>
            <p className="text-[0.7rem] leading-5 text-charcoal-400">
              التوصيل {totals.deliveryFee === 0 ? 'مجاني' : formatPrice(totals.deliveryFee)} — يُعاد تأكيد الطلب عبر واتساب.
            </p>
            <div className="flex gap-2">
              <Button
                className="flex-1"
                onClick={() => {
                  setOpen(false)
                  navigate('/checkout')
                }}
              >
                إتمام الطلب
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  setOpen(false)
                  navigate('/cart')
                }}
              >
                السلة
              </Button>
            </div>
          </div>
        ) : null
      }
    >
      {items.length === 0 ? (
        <EmptyState
          title="سلتك فاضية"
          description="ابدئي من المنتجات أو الباقات، وأي حاجة تضيفيها هتظهر هنا."
          icon={<ShoppingBag className="h-10 w-10" />}
          action={
            <Button
              variant="outline"
              onClick={() => {
                setOpen(false)
                navigate('/products')
              }}
            >
              تصفح المنتجات
            </Button>
          }
        />
      ) : (
        <ul className="space-y-4">
          {items.map((item) => (
            <li key={item.id} className="flex gap-3 rounded-2xl border border-cream-200 bg-white p-3">
              <ProductImage
                src={item.snapshot.image}
                alt={item.snapshot.name}
                className="h-20 w-20 shrink-0 rounded-xl"
              />
              <div className="flex-1 space-y-1">
                <Link
                  to={item.kind === 'bundle' ? `/bundles/${item.snapshot.slug}` : `/products/${item.snapshot.slug}`}
                  onClick={() => setOpen(false)}
                  className="line-clamp-2 text-sm font-semibold text-ink-800 hover:text-green-700"
                >
                  {itemLabel(item)}
                </Link>
                {item.kind === 'bundle' ? (
                  <p className="text-[0.7rem] text-charcoal-400">
                    {item.snapshot.contents.length} منتجات داخل الباقة
                  </p>
                ) : null}
                <div className="flex items-center justify-between gap-2 pt-1">
                  <QuantityStepper
                    size="sm"
                    value={item.quantity}
                    onChange={(next) => setQuantity(item.id, next)}
                  />
                  <span className="num text-sm font-bold text-ink-800">
                    {formatPrice(item.snapshot.price * item.quantity)}
                  </span>
                </div>
              </div>
              <button
                onClick={() => removeItem(item.id)}
                aria-label="حذف"
                className="self-start rounded-full p-1.5 text-charcoal-400 transition-colors hover:bg-danger-soft hover:text-danger"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </li>
          ))}
        </ul>
      )}
      {notes.length > 0 ? (
        <div className="mt-4 space-y-1 rounded-2xl bg-green-100/70 p-3 text-xs leading-6 text-green-700">
          {notes.map((note) => (
            <p key={note}>{note}</p>
          ))}
        </div>
      ) : null}
    </Drawer>
  )
}

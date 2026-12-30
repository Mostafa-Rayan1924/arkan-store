import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { BadgeCheck, Check, ChevronLeft, Info, MessageCircle, ShoppingBag, Truck } from 'lucide-react'
import { toast } from 'sonner'
import { useCategories, useProductBySlug, useProducts, useSettings } from '@/hooks/queries'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { useCartStore } from '@/stores/cartStore'
import { useUiStore } from '@/stores/uiStore'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { QuantityStepper } from '@/components/ui/QuantityStepper'
import { ProductImage } from '@/components/ui/ProductImage'
import { ProductCard } from './ProductCard'
import { Skeleton } from '@/components/ui/Skeleton'
import { EmptyState } from '@/components/ui/EmptyState'
import { formatDate, formatPrice } from '@/lib/format'
import { buildWhatsappLink } from '@/lib/whatsapp'
import {
  defaultSelection,
  findVariantBySelection,
  hasAvailableVariant,
  isPriceOnRequest,
  isSelectionComplete,
  optionStates,
} from './lib'
import { cn } from '@/lib/cn'
import { Rating } from '@/components/ui/Rating'

export function ProductDetailsPage() {
  const { slug = '' } = useParams()
  const { data: product, isLoading } = useProductBySlug(slug)
  const { data: categories = [] } = useCategories()
  const { data: settings } = useSettings()
  const { data: related = [] } = useProducts({ categoryId: product?.categoryId, sort: 'featured' })
  const addProduct = useCartStore((state) => state.addProduct)
  const setCartOpen = useUiStore((state) => state.setCartOpen)
  const [selection, setSelection] = useState<Record<string, string>>({})
  const [quantity, setQuantity] = useState(1)
  const [activeImage, setActiveImage] = useState(0)

  useEffect(() => {
    if (product) setSelection(defaultSelection(product))
    setQuantity(1)
    setActiveImage(0)
  }, [product])

  useDocumentTitle(
    product ? `${product.name} | أركان` : 'المنتج | أركان',
    product?.shortDescription ?? product?.description.slice(0, 150),
  )

  const variant = useMemo(
    () => (product ? findVariantBySelection(product, selection) : undefined),
    [product, selection],
  )
  const groups = useMemo(
    () => (product ? optionStates(product, selection) : []),
    [product, selection],
  )

  if (isLoading) {
    return (
      <div className="container-page grid gap-8 py-10 md:grid-cols-2">
        <Skeleton className="aspect-square w-full rounded-[2rem]" />
        <div className="space-y-4">
          <Skeleton className="h-8 w-2/3" />
          <Skeleton className="h-5 w-1/3" />
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-12 w-1/2" />
        </div>
      </div>
    )
  }

  if (!product) {
    return (
      <div className="container-page py-16">
        <EmptyState
          title="المنتج غير موجود"
          description="يمكن الرابط قديم أو المنتج اتشال."
          action={
            <Link to="/products">
              <Button>رجوع للمنتجات</Button>
            </Link>
          }
        />
      </div>
    )
  }

  const onRequest = isPriceOnRequest(product)
  const available = variant ? variant.isAvailable && variant.price > 0 : false
  const complete = isSelectionComplete(product, selection)
  const categoryName = categories.find((category) => category.id === product.categoryId)?.name
  const inquiry = settings
    ? buildWhatsappLink(settings.whatsappNumber, `مرحبًا أركان، عايزة أستفسر عن ${product.name}.`)
    : null

  const handleAdd = () => {
    if (!variant || !available) {
      toast.error('الاختيار ده غير متوفر حاليًا')
      return
    }
    addProduct(product, variant, quantity)
    setCartOpen(true)
    toast.success('تمت الإضافة للسلة')
  }

  return (
    <div className="container-page py-8">
      <nav className="mb-6 flex flex-wrap items-center gap-1 text-xs text-fg-soft">
        <Link to="/" className="hover:text-green-700">الرئيسية</Link>
        <ChevronLeft className="h-3 w-3" />
        <Link to="/products" className="hover:text-green-700">المنتجات</Link>
        {categoryName ? (
          <>
            <ChevronLeft className="h-3 w-3" />
            <Link to={`/products?category=${categories.find((c) => c.id === product.categoryId)?.slug ?? ''}`} className="hover:text-green-700">
              {categoryName}
            </Link>
          </>
        ) : null}
        <ChevronLeft className="h-3 w-3" />
        <span className="text-fg-muted">{product.name}</span>
      </nav>

      <div className="grid gap-8 md:grid-cols-2">
        <div className="space-y-3">
          <ProductImage
            src={product.images[activeImage] ?? product.images[0]}
            alt={product.name}
            need={product.needs[0]}
            label={categoryName}
            className="aspect-square w-full rounded-[2rem] border border-line"
          />
          {product.images.length > 1 ? (
            <div className="flex gap-2">
              {product.images.map((image, index) => (
                <button
                  key={image}
                  onClick={() => setActiveImage(index)}
                  className={cn(
                    'h-16 w-16 overflow-hidden rounded-xl border-2 transition-colors',
                    index === activeImage ? 'border-green-600' : 'border-transparent',
                  )}
                >
                  <img src={image} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          ) : null}
        </div>

        <div className="space-y-5">
          <div className="space-y-2">
            {categoryName ? <p className="text-xs font-semibold tracking-wide text-gold-700">{categoryName}</p> : null}
            <h1 className="text-2xl font-bold leading-9 text-fg sm:text-3xl">{product.name}</h1>
            <div className="flex flex-wrap items-center gap-3">
              {product.rating > 0 ? <Rating value={product.rating} count={product.reviewCount} size="md" /> : null}
              <span className="text-[0.7rem] text-fg-soft">{product.reviewCount} تقييم</span>
            </div>
            <p className="text-sm leading-7 text-fg-muted">{product.shortDescription}</p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {onRequest ? (
              <span className="text-lg font-semibold text-fg-muted">السعر عند التأكيد</span>
            ) : (
              <>
                <span className="num text-2xl font-bold text-fg">{formatPrice(variant?.price ?? 0)}</span>
                {variant?.compareAtPrice && variant.compareAtPrice > variant.price ? (
                  <span className="num text-base text-fg-soft line-through">
                    {formatPrice(variant.compareAtPrice)}
                  </span>
                ) : null}
              </>
            )}
            {available ? (
              <Badge tone="green">
                <Check className="h-3 w-3" /> متوفر
              </Badge>
            ) : (
              <Badge tone="muted">غير متوفر حاليًا</Badge>
            )}
          </div>

          {groups.map((group) => (
            <div key={group.id} className="space-y-2">
              <p className="text-sm font-semibold text-fg">{group.name}</p>
              <div className="flex flex-wrap gap-2">
                {group.values.map((value) => {
                  const selected = selection[group.id] === value.id
                  return (
                    <button
                      key={value.id}
                      onClick={() => setSelection((current) => ({ ...current, [group.id]: value.id }))}
                      disabled={!value.available}
                      className={cn(
                        'rounded-full border px-4 py-2 text-sm transition-all',
                        selected
                          ? 'border-green-600 bg-green-600 text-white'
                          : 'border-line bg-surface text-fg-muted hover:border-green-600',
                        !value.available && 'cursor-not-allowed border-dashed text-fg-soft line-through opacity-60',
                      )}
                    >
                      {value.label}
                    </button>
                  )
                })}
              </div>
            </div>
          ))}

          <div className="flex flex-wrap items-center gap-3">
            <QuantityStepper value={quantity} onChange={setQuantity} disabled={!available} />
            <Button size="lg" className="flex-1 gap-2" onClick={handleAdd} disabled={!available || !complete}>
              <ShoppingBag className="h-4 w-4" />
              {onRequest ? 'اسألي عن السعر' : 'أضيفي للسلة'}
            </Button>
          </div>

          {!available && !onRequest ? (
            <p className="rounded-2xl bg-danger-soft px-4 py-3 text-xs leading-6 text-danger">
              الاختيار المحدد غير متوفر حاليًا. جرّبي اختيار تاني، أو كلمينا على واتساب.
            </p>
          ) : null}

          {onRequest ? (
            <div className="rounded-2xl bg-cream dark:bg-surface-2 p-4 text-xs leading-6 text-fg-muted">
              السعر لم يُعلن بعد لهذا المنتج. تقدري تسألي عنه على واتساب وفريق أركان يرد عليك.
              {inquiry ? (
                <a href={inquiry} target="_blank" rel="noreferrer" className="mt-2 block">
                  <Button variant="outline" size="sm" className="gap-2">
                    <MessageCircle className="h-3.5 w-3.5" /> اسألي عن السعر
                  </Button>
                </a>
              ) : null}
            </div>
          ) : null}

          <div className="grid gap-2 rounded-2xl border border-line bg-surface p-4 text-xs text-fg-muted sm:grid-cols-2">
            <p className="flex items-center gap-2">
              <Truck className="h-4 w-4 text-green-600" />
              {settings?.deliveryNote ?? `توصيل لكل المحافظات — رسوم ثابتة ${formatPrice(75)}`}
            </p>
            <p className="flex items-center gap-2">
              <Info className="h-4 w-4 text-green-600" /> الطلب يُؤكد على واتساب
            </p>
          </div>

          <div className="space-y-2">
            <h2 className="text-sm font-semibold text-fg">الوصف</h2>
            <p className="whitespace-pre-line text-sm leading-8 text-fg-muted">{product.description}</p>
          </div>

          {product.tags.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {product.tags.map((tag) => (
                <span key={tag} className="rounded-full bg-cream dark:bg-surface-2 px-3 py-1 text-[0.7rem] text-fg-muted">
                  {tag}
                </span>
              ))}
            </div>
          ) : null}
        </div>
      </div>

      {product.reviews.length > 0 ? (
        <section className="mt-14 rounded-[1.8rem] border border-line bg-surface p-5 sm:p-7">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="text-xl font-extrabold text-fg">تقييمات المنتج</h2>
              <p className="mt-1 text-[0.72rem] text-fg-soft">تقييمات توضيحية للمرحلة التجريبية.</p>
            </div>
            <div className="flex items-center gap-3 rounded-2xl bg-cream px-4 py-2 dark:bg-surface-2">
              <span className="num font-display text-2xl font-extrabold text-fg">{product.rating.toFixed(1)}</span>
              <div>
                <Rating value={product.rating} showValue={false} />
                <p className="num text-[0.66rem] text-fg-muted">{product.reviewCount} تقييم</p>
              </div>
            </div>
          </div>
          <ul className="mt-5 divide-y divide-line">
            {product.reviews.map((review) => (
              <li key={review.id} className="flex flex-col gap-1.5 py-4">
                <div className="flex flex-wrap items-center gap-2">
                  <Rating value={review.rating} showValue={false} />
                  <span className="text-[0.8rem] font-bold text-fg">{review.author}</span>
                  {review.verified ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-green-100 px-2 py-0.5 text-[0.62rem] font-semibold text-green-800 dark:bg-green-900/40 dark:text-green-200">
                      <BadgeCheck className="h-3 w-3" /> شراء موثّق
                    </span>
                  ) : null}
                  <span className="num text-[0.66rem] text-fg-soft">{formatDate(review.date)}</span>
                </div>
                <p className="text-[0.82rem] leading-7 text-fg-muted">{review.body}</p>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {related.filter((item) => item.id !== product.id).length > 0 ? (
        <section className="mt-14">
          <h2 className="text-xl font-bold text-fg">منتجات مشابهة</h2>
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {related
              .filter((item) => item.id !== product.id)
              .slice(0, 4)
              .map((item) => (
                <ProductCard key={item.id} product={item} categoryName={categoryName} />
              ))}
          </div>
        </section>
      ) : null}

      {!hasAvailableVariant(product) && !onRequest ? (
        <p className="mt-8 rounded-2xl bg-cream dark:bg-surface-2 px-4 py-3 text-xs text-fg-muted">
          المنتج غير متوفر بكل اختياراته حاليًا — تقدر تسأل عن ميعاد توفره على واتساب.
        </p>
      ) : null}
    </div>
  )
}

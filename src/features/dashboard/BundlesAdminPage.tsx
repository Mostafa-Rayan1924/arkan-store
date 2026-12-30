import { useState } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { ImageUploader } from '@/components/ui/ImageUploader'
import { useBundles, useDeleteBundle, useProducts, useSaveBundle } from '@/hooks/queries'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { Badge } from '@/components/ui/Badge'
import { Field, Input, Select, Textarea } from '@/components/ui/Field'
import { bundleContents, bundleOriginalTotal } from '@/features/bundles/lib'
import { formatDate, formatPrice } from '@/lib/format'
import { isBundleActive } from '@/lib/pricing'
import type { Bundle, DeliveryDiscountMode } from '@/types'

const toDateInput = (value: string) => new Date(value).toISOString().slice(0, 10)

interface DraftItem {
  productId: string
  variantId: string
  quantity: number
}

export function BundlesAdminPage() {
  const { data: bundles = [] } = useBundles(true)
  const { data: products = [] } = useProducts({ includeInactive: true })
  const saveBundle = useSaveBundle()
  const deleteBundle = useDeleteBundle()
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState<Bundle | null>(null)
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [images, setImages] = useState<string[]>([])
  const [bundlePrice, setBundlePrice] = useState(0)
  const [items, setItems] = useState<DraftItem[]>([])
  const [deliveryMode, setDeliveryMode] = useState<DeliveryDiscountMode>('none')
  const [deliveryValue, setDeliveryValue] = useState(0)
  const [startDate, setStartDate] = useState(toDateInput(new Date().toISOString()))
  const [endDate, setEndDate] = useState(toDateInput(new Date(Date.now() + 60 * 86400000).toISOString()))
  const [isActive, setIsActive] = useState(true)
  useDocumentTitle('الباقات | لوحة تحكم أركان')

  const startEdit = (bundle: Bundle) => {
    setEditing(bundle)
    setName(bundle.name)
    setDescription(bundle.description)
    setImages(bundle.images?.length ? bundle.images : bundle.image ? [bundle.image] : [])
    setBundlePrice(bundle.bundlePrice)
    setItems(
      bundle.items.map((item) => ({
        productId: item.productId,
        variantId: item.variantId ?? '',
        quantity: item.quantity,
      })),
    )
    setDeliveryMode(bundle.deliveryDiscount.mode)
    setDeliveryValue(bundle.deliveryDiscount.value)
    setStartDate(toDateInput(bundle.startDate))
    setEndDate(toDateInput(bundle.endDate))
    setIsActive(bundle.isActive)
    setOpen(true)
  }

  const draftOriginal = items.reduce((sum, item) => {
    const product = products.find((candidate) => candidate.id === item.productId)
    const variant = product?.variants.find((candidate) => candidate.id === item.variantId) ?? product?.variants[0]
    return sum + (variant?.price ?? 0) * item.quantity
  }, 0)

  const save = async () => {
    if (!name.trim() || items.length === 0) {
      toast.error('الاسم ومنتج واحد على الأقل مطلوبين')
      return
    }
    const payload = {
      name: name.trim(),
      slug: name.trim().replace(/\s+/g, '-'),
      description,
      image: images[0],
      images,
      items: items.map((item, index) => ({
        id: `bit-${index}-${Date.now()}`,
        productId: item.productId,
        variantId: item.variantId || undefined,
        quantity: Number(item.quantity) || 1,
      })),
      bundlePrice: Number(bundlePrice) || 0,
      deliveryDiscount: { mode: deliveryMode, value: Number(deliveryValue) || 0 },
      startDate: new Date(`${startDate}T00:00:00`).toISOString(),
      endDate: new Date(`${endDate}T23:59:59`).toISOString(),
      isActive,
    }
    await saveBundle.mutateAsync({ id: editing?.id, data: payload })
    toast.success(editing ? 'تم تحديث الباقة' : 'تم إضافة الباقة')
    setOpen(false)
    setEditing(null)
  }

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-fg">الباقات</h1>
          <p className="text-xs text-fg-soft">{bundles.length} باقة</p>
        </div>
        <Button
          className="gap-2"
          onClick={() => {
            setEditing(null)
            setName('')
            setDescription('')
            setImages([])
            setBundlePrice(0)
            setItems([])
            setDeliveryMode('none')
            setDeliveryValue(0)
            setIsActive(true)
            setOpen(true)
          }}
        >
          <Plus className="h-4 w-4" /> باقة جديدة
        </Button>
      </header>

      <div className="grid gap-3 sm:grid-cols-2">
        {bundles.map((bundle) => {
          const original = bundleOriginalTotal(bundle, products)
          const contents = bundleContents(bundle, products)
          return (
            <article key={bundle.id} className="rounded-[1.5rem] border border-line bg-surface p-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h2 className="text-sm font-semibold text-fg">{bundle.name}</h2>
                  <p className="text-[0.68rem] text-fg-soft">
                    {formatDate(bundle.startDate)} — {formatDate(bundle.endDate)}
                  </p>
                </div>
                <Badge tone={isBundleActive(bundle) ? 'green' : 'muted'}>
                  {isBundleActive(bundle) ? 'متاحة' : 'غير متاحة'}
                </Badge>
              </div>
              <p className="mt-2 text-[0.7rem] leading-6 text-fg-muted">
                {contents.map((entry) => `${entry.product.name} × ${entry.item.quantity}`).join(' + ') || 'بدون منتجات'}
              </p>
              <p className="num mt-2 text-xs text-fg-muted">
                {formatPrice(bundle.bundlePrice)}
                {original > bundle.bundlePrice ? (
                  <span className="text-fg-soft line-through"> · {formatPrice(original)}</span>
                ) : null}
              </p>
              <div className="mt-3 flex items-center gap-2">
                <Button size="sm" variant="outline" onClick={() => startEdit(bundle)}>تعديل</Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() =>
                    saveBundle.mutate({
                      id: bundle.id,
                      data: { ...bundle, isActive: !bundle.isActive },
                    })
                  }
                >
                  {bundle.isActive ? 'إيقاف' : 'تفعيل'}
                </Button>
                <button
                  onClick={() => {
                    if (window.confirm(`حذف ${bundle.name}؟`)) {
                      deleteBundle.mutate(bundle.id, { onSuccess: () => toast.success('تم الحذف') })
                    }
                  }}
                  className="ml-auto rounded-full p-1.5 text-fg-soft hover:bg-danger-soft hover:text-danger"
                  aria-label="حذف"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </article>
          )
        })}
      </div>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title={editing ? 'تعديل باقة' : 'باقة جديدة'}
        size="max-w-2xl"
        footer={
          <>
            <Button onClick={save}>حفظ</Button>
            <Button variant="ghost" onClick={() => setOpen(false)}>إلغاء</Button>
          </>
        }
      >
        <div className="space-y-3">
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="اسم الباقة" required>
              <Input value={name} onChange={(event) => setName(event.target.value)} />
            </Field>
            <div className="sm:col-span-2">
              <ImageUploader images={images} onChange={setImages} max={5} label="صور الباقة (حتى ٥ صور)" />
            </div>
          </div>
          <Field label="الوصف">
            <Textarea value={description} onChange={(event) => setDescription(event.target.value)} />
          </Field>

          <div className="rounded-2xl border border-line p-3">
            <div className="mb-2 flex items-center justify-between">
              <p className="text-sm font-semibold text-fg">منتجات الباقة</p>
              <Button
                size="sm"
                variant="outline"
                onClick={() => setItems([...items, { productId: products[0]?.id ?? '', variantId: '', quantity: 1 }])}
              >
                + منتج
              </Button>
            </div>
            <div className="space-y-2">
              {items.map((item, index) => {
                const product = products.find((candidate) => candidate.id === item.productId)
                return (
                  <div key={index} className="grid grid-cols-[1.4fr_1fr_60px_32px] items-center gap-2">
                    <Select
                      value={item.productId}
                      onChange={(event) =>
                        setItems(items.map((entry, entryIndex) =>
                          entryIndex === index ? { ...entry, productId: event.target.value, variantId: '' } : entry,
                        ))
                      }
                    >
                      {products.map((candidate) => (
                        <option key={candidate.id} value={candidate.id}>{candidate.name}</option>
                      ))}
                    </Select>
                    <Select
                      value={item.variantId}
                      onChange={(event) =>
                        setItems(items.map((entry, entryIndex) =>
                          entryIndex === index ? { ...entry, variantId: event.target.value } : entry,
                        ))
                      }
                    >
                      <option value="">التركيبة الافتراضية</option>
                      {(product?.variants ?? []).map((variant) => (
                        <option key={variant.id} value={variant.id}>
                          {variant.selectedOptions
                            .map((selected) => product?.optionGroups.find((group) => group.id === selected.groupId)?.values.find((value) => value.id === selected.valueId)?.label)
                            .filter(Boolean)
                            .join(' · ') || 'أساسي'}
                        </option>
                      ))}
                    </Select>
                    <Input
                      type="number"
                      min={1}
                      value={item.quantity}
                      onChange={(event) =>
                        setItems(items.map((entry, entryIndex) =>
                          entryIndex === index ? { ...entry, quantity: Number(event.target.value) } : entry,
                        ))
                      }
                    />
                    <button
                      onClick={() => setItems(items.filter((_, entryIndex) => entryIndex !== index))}
                      className="rounded-full p-1.5 text-fg-soft hover:bg-danger-soft hover:text-danger"
                      aria-label="حذف"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                )
              })}
              {items.length === 0 ? <p className="text-xs text-fg-soft">أضيفي منتجات للباقة.</p> : null}
            </div>
            <p className="num mt-2 text-xs text-fg-muted">إجمالي سعر المنتجات: {formatPrice(draftOriginal)}</p>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <Field label="سعر الباقة" required>
              <Input type="number" value={bundlePrice} onChange={(event) => setBundlePrice(Number(event.target.value))} />
            </Field>
            <Field label="خصم التوصيل">
              <Select value={deliveryMode} onChange={(event) => setDeliveryMode(event.target.value as DeliveryDiscountMode)}>
                <option value="none">بدون</option>
                <option value="free">توصيل مجاني</option>
                <option value="amount">مبلغ</option>
                <option value="percent">نسبة %</option>
              </Select>
            </Field>
            <Field label="قيمة خصم التوصيل">
              <Input type="number" value={deliveryValue} onChange={(event) => setDeliveryValue(Number(event.target.value))} />
            </Field>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="من تاريخ">
              <Input type="date" value={startDate} onChange={(event) => setStartDate(event.target.value)} />
            </Field>
            <Field label="إلى تاريخ">
              <Input type="date" value={endDate} onChange={(event) => setEndDate(event.target.value)} />
            </Field>
          </div>
          <label className="flex items-center gap-2 text-sm text-fg-muted">
            <input type="checkbox" checked={isActive} onChange={(event) => setIsActive(event.target.checked)} />
            الباقة مفعّلة
          </label>
        </div>
      </Modal>
    </div>
  )
}

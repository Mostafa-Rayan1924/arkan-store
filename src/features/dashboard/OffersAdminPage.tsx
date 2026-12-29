import { useState } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { useDeleteOffer, useOffers, useProducts, useSaveOffer } from '@/hooks/queries'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { Badge } from '@/components/ui/Badge'
import { Field, Input, Select, Textarea } from '@/components/ui/Field'
import { formatDate, formatPrice } from '@/lib/format'
import { isOfferActive } from '@/lib/pricing'
import type { Offer, OfferDiscountType, OfferTarget } from '@/types'

const toDateInput = (value: string) => new Date(value).toISOString().slice(0, 10)

const emptyDraft = {
  name: '',
  description: '',
  discountType: 'percent' as OfferDiscountType,
  discountValue: 10,
  appliesTo: 'product' as OfferTarget,
  targetIds: [] as string[],
  startDate: toDateInput(new Date().toISOString()),
  endDate: toDateInput(new Date(Date.now() + 30 * 86400000).toISOString()),
  isActive: true,
  priority: 1,
}

export function OffersAdminPage() {
  const { data: offers = [] } = useOffers(true)
  const { data: products = [] } = useProducts({ includeInactive: true })
  const saveOffer = useSaveOffer()
  const deleteOffer = useDeleteOffer()
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState<Offer | null>(null)
  const [draft, setDraft] = useState(emptyDraft)
  useDocumentTitle('العروض | لوحة تحكم أركان')

  const startEdit = (offer: Offer) => {
    setEditing(offer)
    setDraft({
      name: offer.name,
      description: offer.description ?? '',
      discountType: offer.discountType,
      discountValue: offer.discountValue,
      appliesTo: offer.appliesTo,
      targetIds: offer.targetIds,
      startDate: toDateInput(offer.startDate),
      endDate: toDateInput(offer.endDate),
      isActive: offer.isActive,
      priority: offer.priority,
    })
    setOpen(true)
  }

  const save = async () => {
    if (!draft.name.trim()) {
      toast.error('اسم العرض مطلوب')
      return
    }
    const payload = {
      name: draft.name.trim(),
      description: draft.description,
      discountType: draft.discountType,
      discountValue: Number(draft.discountValue) || 0,
      appliesTo: draft.appliesTo,
      targetIds: draft.appliesTo === 'order' ? [] : draft.targetIds,
      startDate: new Date(`${draft.startDate}T00:00:00`).toISOString(),
      endDate: new Date(`${draft.endDate}T23:59:59`).toISOString(),
      isActive: draft.isActive,
      priority: Number(draft.priority) || 1,
    }
    await saveOffer.mutateAsync({ id: editing?.id, data: payload })
    toast.success(editing ? 'تم تحديث العرض' : 'تم إضافة العرض')
    setOpen(false)
    setEditing(null)
    setDraft(emptyDraft)
  }

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-ink-800">العروض</h1>
          <p className="text-xs text-charcoal-400">{offers.length} عرض — يُحسب العرض في السلة حسب التاريخ والأولوية.</p>
        </div>
        <Button
          className="gap-2"
          onClick={() => {
            setEditing(null)
            setDraft(emptyDraft)
            setOpen(true)
          }}
        >
          <Plus className="h-4 w-4" /> عرض جديد
        </Button>
      </header>

      <div className="grid gap-3 sm:grid-cols-2">
        {offers.map((offer) => {
          const active = isOfferActive(offer)
          return (
            <article key={offer.id} className="rounded-[1.5rem] border border-cream-200 bg-white p-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h2 className="text-sm font-semibold text-ink-800">{offer.name}</h2>
                  <p className="text-[0.68rem] text-charcoal-400">
                    {formatDate(offer.startDate)} — {formatDate(offer.endDate)}
                  </p>
                </div>
                <Badge tone={active ? 'green' : 'muted'}>{active ? 'ساري' : 'غير ساري'}</Badge>
              </div>
              <p className="mt-2 text-xs text-charcoal-500">
                {offer.discountType === 'percent'
                  ? `خصم ${offer.discountValue}%`
                  : offer.discountType === 'amount'
                    ? `خصم ${formatPrice(offer.discountValue)}`
                    : offer.discountType === 'delivery-free'
                      ? 'توصيل مجاني'
                      : `خصم توصيل ${formatPrice(offer.discountValue)}`}
                {' · '}
                {offer.appliesTo === 'product' ? 'على منتجات' : offer.appliesTo === 'bundle' ? 'على باقات' : 'على الطلب'}
              </p>
              <div className="mt-3 flex items-center gap-2">
                <Button size="sm" variant="outline" onClick={() => startEdit(offer)}>تعديل</Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => saveOffer.mutate({ id: offer.id, data: { ...offer, isActive: !offer.isActive } })}
                >
                  {offer.isActive ? 'إيقاف' : 'تفعيل'}
                </Button>
                <button
                  onClick={() => {
                    if (window.confirm(`حذف ${offer.name}؟`)) {
                      deleteOffer.mutate(offer.id, { onSuccess: () => toast.success('تم الحذف') })
                    }
                  }}
                  className="ml-auto rounded-full p-1.5 text-charcoal-400 hover:bg-danger-soft hover:text-danger"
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
        title={editing ? 'تعديل عرض' : 'عرض جديد'}
        footer={
          <>
            <Button onClick={save}>حفظ</Button>
            <Button variant="ghost" onClick={() => setOpen(false)}>إلغاء</Button>
          </>
        }
      >
        <div className="space-y-3">
          <Field label="اسم العرض" required>
            <Input value={draft.name} onChange={(event) => setDraft({ ...draft, name: event.target.value })} />
          </Field>
          <Field label="وصف">
            <Textarea value={draft.description} onChange={(event) => setDraft({ ...draft, description: event.target.value })} />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="نوع الخصم">
              <Select
                value={draft.discountType}
                onChange={(event) => setDraft({ ...draft, discountType: event.target.value as OfferDiscountType })}
              >
                <option value="percent">نسبة %</option>
                <option value="amount">مبلغ ثابت</option>
                <option value="delivery-free">توصيل مجاني</option>
                <option value="delivery-amount">خصم على التوصيل</option>
              </Select>
            </Field>
            <Field label="القيمة">
              <Input
                type="number"
                value={draft.discountValue}
                onChange={(event) => setDraft({ ...draft, discountValue: Number(event.target.value) })}
              />
            </Field>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Field label="ينطبق على">
              <Select
                value={draft.appliesTo}
                onChange={(event) => setDraft({ ...draft, appliesTo: event.target.value as OfferTarget })}
              >
                <option value="product">منتجات</option>
                <option value="bundle">باقات</option>
                <option value="order">الطلب بالكامل</option>
              </Select>
            </Field>
            <Field label="الأولوية">
              <Input
                type="number"
                value={draft.priority}
                onChange={(event) => setDraft({ ...draft, priority: Number(event.target.value) })}
              />
            </Field>
          </div>
          {draft.appliesTo === 'product' ? (
            <Field label="المنتجات المستهدفة" hint="اتركيها فاضية لتطبيق العرض على كل منتجات النوع">
              <div className="max-h-40 space-y-1 overflow-y-auto rounded-2xl border border-cream-200 p-2">
                {products.map((product) => (
                  <label key={product.id} className="flex items-center gap-2 text-xs text-charcoal-600">
                    <input
                      type="checkbox"
                      checked={draft.targetIds.includes(product.id)}
                      onChange={(event) =>
                        setDraft({
                          ...draft,
                          targetIds: event.target.checked
                            ? [...draft.targetIds, product.id]
                            : draft.targetIds.filter((id) => id !== product.id),
                        })
                      }
                    />
                    {product.name}
                  </label>
                ))}
              </div>
            </Field>
          ) : null}
          <div className="grid grid-cols-2 gap-3">
            <Field label="من تاريخ">
              <Input type="date" value={draft.startDate} onChange={(event) => setDraft({ ...draft, startDate: event.target.value })} />
            </Field>
            <Field label="إلى تاريخ">
              <Input type="date" value={draft.endDate} onChange={(event) => setDraft({ ...draft, endDate: event.target.value })} />
            </Field>
          </div>
          <label className="flex items-center gap-2 text-sm text-charcoal-600">
            <input type="checkbox" checked={draft.isActive} onChange={(event) => setDraft({ ...draft, isActive: event.target.checked })} />
            العرض مفعّل
          </label>
        </div>
      </Modal>
    </div>
  )
}

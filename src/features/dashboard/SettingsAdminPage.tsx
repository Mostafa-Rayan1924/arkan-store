import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { useSettings, useUpdateSettings } from '@/hooks/queries'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { Button } from '@/components/ui/Button'
import { Field, Input, Select, Textarea } from '@/components/ui/Field'
import type { DeliveryDiscountMode, StoreSettings } from '@/types'

export function SettingsAdminPage() {
  const { data: settings } = useSettings()
  const updateSettings = useUpdateSettings()
  const [draft, setDraft] = useState<StoreSettings | null>(null)
  useDocumentTitle('الإعدادات | لوحة تحكم أركان')

  useEffect(() => {
    if (settings && !draft) setDraft(settings)
  }, [settings, draft])

  if (!draft) return <p className="text-sm text-fg-soft">جاري التحميل...</p>

  const save = async () => {
    await updateSettings.mutateAsync(draft)
    toast.success('تم حفظ الإعدادات')
  }

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-fg">إعدادات المتجر</h1>
          <p className="text-xs text-fg-soft">التغييرات تنعكس على واجهة العميل بعد الحفظ.</p>
        </div>
        <Button onClick={save}>حفظ التغييرات</Button>
      </header>

      <div className="grid gap-4 lg:grid-cols-2">
        <section className="space-y-3 rounded-[1.5rem] border border-line bg-surface p-4">
          <h2 className="text-sm font-semibold text-fg">بيانات المتجر</h2>
          <Field label="اسم المتجر">
            <Input value={draft.storeName} onChange={(event) => setDraft({ ...draft, storeName: event.target.value })} />
          </Field>
          <Field label="الشعار النصي">
            <Input value={draft.tagline} onChange={(event) => setDraft({ ...draft, tagline: event.target.value })} dir="ltr" />
          </Field>
          <Field label="الوصف">
            <Textarea value={draft.description} onChange={(event) => setDraft({ ...draft, description: event.target.value })} />
          </Field>
          <Field label="نص الشريط العلوي">
            <Input value={draft.announcement} onChange={(event) => setDraft({ ...draft, announcement: event.target.value })} />
          </Field>
          <Field label="سطر التوصيل الظاهر في الموقع" hint="يظهر في الهيدر والرئيسية وصفحة المنتج">
            <Textarea value={draft.deliveryNote} onChange={(event) => setDraft({ ...draft, deliveryNote: event.target.value })} />
          </Field>
          <label className="flex items-center gap-2 text-sm text-fg-muted">
            <input
              type="checkbox"
              checked={draft.announcementEnabled}
              onChange={(event) => setDraft({ ...draft, announcementEnabled: event.target.checked })}
            />
            إظهار الشريط العلوي
          </label>
        </section>

        <section className="space-y-3 rounded-[1.5rem] border border-green-500/30 bg-surface p-4">
          <div className="rounded-2xl bg-green-100 px-4 py-3 text-[0.72rem] leading-6 text-green-900 dark:bg-green-900/30 dark:text-green-100">
            <p className="font-bold">رقم استقبال الطلبات</p>
            <p>الطلبات بتوصل على الرقم ده عبر واتساب. غيّره من هنا بس — الموقع كله بيقرأ من نفس المكان.</p>
          </div>
          <Field label="رقم واتساب الطلبات" hint="اكتبه بصيغة دولية: 201156581025 (أو 01156581025)">
            <Input value={draft.whatsappNumber} onChange={(event) => setDraft({ ...draft, whatsappNumber: event.target.value })} dir="ltr" />
          </Field>
          <Field label="رقم التواصل">
            <Input value={draft.contactPhone} onChange={(event) => setDraft({ ...draft, contactPhone: event.target.value })} dir="ltr" />
          </Field>
          <Field label="رابط إنستجرام">
            <Input value={draft.instagramUrl} onChange={(event) => setDraft({ ...draft, instagramUrl: event.target.value })} dir="ltr" />
          </Field>
          <Field label="رابط قناة واتساب">
            <Input value={draft.whatsappChannelUrl} onChange={(event) => setDraft({ ...draft, whatsappChannelUrl: event.target.value })} dir="ltr" />
          </Field>
          <Field label="العنوان">
            <Textarea value={draft.address} onChange={(event) => setDraft({ ...draft, address: event.target.value })} />
          </Field>
        </section>

        <section className="space-y-3 rounded-[1.5rem] border border-line bg-surface p-4">
          <h2 className="text-sm font-semibold text-fg">التوصيل</h2>
          <Field label="رسوم التوصيل (جنيه)">
            <Input
              type="number"
              value={draft.delivery.fee}
              onChange={(event) =>
                setDraft({ ...draft, delivery: { ...draft.delivery, fee: Number(event.target.value) } })
              }
            />
          </Field>
          <label className="flex items-center gap-2 text-sm text-fg-muted">
            <input
              type="checkbox"
              checked={draft.delivery.freeDeliveryEnabled}
              onChange={(event) =>
                setDraft({ ...draft, delivery: { ...draft.delivery, freeDeliveryEnabled: event.target.checked } })
              }
            />
            تفعيل التوصيل المجاني بحد أدنى
          </label>
          <Field label="حد التوصيل المجاني (جنيه)">
            <Input
              type="number"
              value={draft.delivery.freeDeliveryThreshold ?? 0}
              onChange={(event) =>
                setDraft({ ...draft, delivery: { ...draft.delivery, freeDeliveryThreshold: Number(event.target.value) } })
              }
            />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="خصم توصيل عام">
              <Select
                value={draft.delivery.discountMode}
                onChange={(event) =>
                  setDraft({
                    ...draft,
                    delivery: { ...draft.delivery, discountMode: event.target.value as DeliveryDiscountMode },
                  })
                }
              >
                <option value="none">بدون</option>
                <option value="free">توصيل مجاني</option>
                <option value="amount">مبلغ</option>
                <option value="percent">نسبة %</option>
              </Select>
            </Field>
            <Field label="القيمة">
              <Input
                type="number"
                value={draft.delivery.discountValue}
                onChange={(event) =>
                  setDraft({ ...draft, delivery: { ...draft.delivery, discountValue: Number(event.target.value) } })
                }
              />
            </Field>
          </div>
        </section>

        <section className="space-y-3 rounded-[1.5rem] border border-line bg-surface p-4">
          <h2 className="text-sm font-semibold text-fg">ألوان الهوية</h2>
          <p className="text-[0.68rem] leading-5 text-fg-soft">
            الألوان مستخرجة من الشعار. تعديلها هنا يغيّر متغيرات الـ CSS المستخدمة في الواجهة.
          </p>
          <div className="grid grid-cols-2 gap-3">
            {([
              ['charcoal', 'الفحمي'],
              ['green', 'الأخضر النباتي'],
              ['gold', 'الذهبي'],
              ['cream', 'الكريمي'],
            ] as const).map(([key, label]) => (
              <Field key={key} label={label}>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={draft.theme[key]}
                    onChange={(event) => setDraft({ ...draft, theme: { ...draft.theme, [key]: event.target.value } })}
                    className="h-10 w-12 rounded-lg border border-line"
                  />
                  <Input
                    value={draft.theme[key]}
                    onChange={(event) => setDraft({ ...draft, theme: { ...draft.theme, [key]: event.target.value } })}
                    dir="ltr"
                  />
                </div>
              </Field>
            ))}
          </div>
          <Field label="نص الفوتر">
            <Textarea value={draft.footerText} onChange={(event) => setDraft({ ...draft, footerText: event.target.value })} />
          </Field>
        </section>
      </div>
    </div>
  )
}

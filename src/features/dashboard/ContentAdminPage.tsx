import { useEffect, useState } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { useSettings, useUpdateSettings } from '@/hooks/queries'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { Button } from '@/components/ui/Button'
import { Field, Input, Textarea } from '@/components/ui/Field'
import type { HomeContent } from '@/types'

const sectionLabels: Record<keyof HomeContent['visibleSections'], string> = {
  categories: 'الأقسام',
  featured: 'المنتجات المميزة',
  bestSellers: 'الأكثر مبيعًا',
  newest: 'أحدث المنتجات',
  bundles: 'الباقات',
  offers: 'العروض',
  about: 'عن أركان',
  testimonials: 'آراء العملاء',
  contact: 'التواصل',
}

export function ContentAdminPage() {
  const { data: settings } = useSettings()
  const updateSettings = useUpdateSettings()
  const [home, setHome] = useState<HomeContent | null>(null)
  useDocumentTitle('محتوى الصفحة | لوحة تحكم أركان')

  useEffect(() => {
    if (settings && !home) setHome(settings.home)
  }, [settings, home])

  if (!home) return <p className="text-sm text-charcoal-400">جاري التحميل...</p>

  const save = async () => {
    await updateSettings.mutateAsync({ home })
    toast.success('تم حفظ المحتوى')
  }

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-ink-800">محتوى الصفحة الرئيسية</h1>
          <p className="text-xs text-charcoal-400">تحكمي في الأقسام والنصوص الظاهرة للعميل.</p>
        </div>
        <Button onClick={save}>حفظ</Button>
      </header>

      <div className="grid gap-4 lg:grid-cols-2">
        <section className="space-y-3 rounded-[1.5rem] border border-cream-200 bg-white p-4">
          <h2 className="text-sm font-semibold text-ink-800">الهيرو</h2>
          <Field label="العنوان">
            <Input value={home.heroTitle} onChange={(event) => setHome({ ...home, heroTitle: event.target.value })} />
          </Field>
          <Field label="الوصف">
            <Textarea value={home.heroSubtitle} onChange={(event) => setHome({ ...home, heroSubtitle: event.target.value })} />
          </Field>
          <Field label="رابط الصورة">
            <Input value={home.heroImage ?? ''} onChange={(event) => setHome({ ...home, heroImage: event.target.value })} dir="ltr" />
          </Field>
          <Field label="نص الزر">
            <Input value={home.heroCtaLabel} onChange={(event) => setHome({ ...home, heroCtaLabel: event.target.value })} />
          </Field>
        </section>

        <section className="space-y-3 rounded-[1.5rem] border border-cream-200 bg-white p-4">
          <h2 className="text-sm font-semibold text-ink-800">قسم «عن أركان»</h2>
          <Field label="العنوان">
            <Input value={home.aboutTitle} onChange={(event) => setHome({ ...home, aboutTitle: event.target.value })} />
          </Field>
          <Field label="النص">
            <Textarea value={home.aboutBody} onChange={(event) => setHome({ ...home, aboutBody: event.target.value })} rows={5} />
          </Field>
        </section>

        <section className="space-y-3 rounded-[1.5rem] border border-cream-200 bg-white p-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-ink-800">مميزات التعامل</h2>
            <Button
              size="sm"
              variant="outline"
              className="gap-1"
              onClick={() =>
                setHome({
                  ...home,
                  featureItems: [
                    ...home.featureItems,
                    { id: `ft-${Date.now()}`, title: '', description: '' },
                  ],
                })
              }
            >
              <Plus className="h-3.5 w-3.5" /> ميزة
            </Button>
          </div>
          <div className="space-y-2">
            {home.featureItems.map((feature, index) => (
              <div key={feature.id} className="space-y-1 rounded-2xl border border-cream-200 p-2">
                <div className="flex gap-2">
                  <Input
                    value={feature.title}
                    placeholder="العنوان"
                    onChange={(event) =>
                      setHome({
                        ...home,
                        featureItems: home.featureItems.map((item, itemIndex) =>
                          itemIndex === index ? { ...item, title: event.target.value } : item,
                        ),
                      })
                    }
                  />
                  <button
                    onClick={() =>
                      setHome({ ...home, featureItems: home.featureItems.filter((_, itemIndex) => itemIndex !== index) })
                    }
                    className="rounded-full p-2 text-charcoal-400 hover:bg-danger-soft hover:text-danger"
                    aria-label="حذف"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                <Input
                  value={feature.description}
                  placeholder="الوصف"
                  onChange={(event) =>
                    setHome({
                      ...home,
                      featureItems: home.featureItems.map((item, itemIndex) =>
                        itemIndex === index ? { ...item, description: event.target.value } : item,
                      ),
                    })
                  }
                />
              </div>
            ))}
          </div>
        </section>

        <section className="space-y-3 rounded-[1.5rem] border border-cream-200 bg-white p-4">
          <h2 className="text-sm font-semibold text-ink-800">أقسام الصفحة</h2>
          <div className="grid grid-cols-2 gap-2">
            {(Object.keys(sectionLabels) as (keyof HomeContent['visibleSections'])[]).map((key) => (
              <label key={key} className="flex items-center gap-2 text-xs text-charcoal-600">
                <input
                  type="checkbox"
                  checked={home.visibleSections[key]}
                  onChange={(event) =>
                    setHome({
                      ...home,
                      visibleSections: { ...home.visibleSections, [key]: event.target.checked },
                    })
                  }
                />
                {sectionLabels[key]}
              </label>
            ))}
          </div>
        </section>
      </div>
    </div>
  )
}

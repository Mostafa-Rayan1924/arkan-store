import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Plus, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { SlugHint } from '@/components/ui/SlugHint'
import {
  useCategories,
  useCreateProduct,
  useProducts,
  useUpdateProduct,
} from '@/hooks/queries'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { Button } from '@/components/ui/Button'
import { Field, Input, Select, Textarea } from '@/components/ui/Field'
import { ProductImage } from '@/components/ui/ProductImage'
import type { Product, ProductOptionGroup, ProductVariant } from '@/types'

const newId = (prefix: string) => `${prefix}-${Math.random().toString(36).slice(2, 8)}`

interface DraftGroup {
  id: string
  name: string
  values: { id: string; label: string; isAvailable: boolean }[]
}

interface DraftVariant {
  key: string
  selectedOptions: { groupId: string; valueId: string }[]
  price: number
  compareAtPrice?: number
  isAvailable: boolean
}

function combinations(groups: DraftGroup[]): { key: string; selectedOptions: { groupId: string; valueId: string }[] }[] {
  if (groups.length === 0) return [{ key: 'single', selectedOptions: [] }]
  let acc: { key: string; selectedOptions: { groupId: string; valueId: string }[] }[] = [{ key: '', selectedOptions: [] }]
  for (const group of groups) {
    if (group.values.length === 0) return []
    const next: typeof acc = []
    for (const entry of acc) {
      for (const value of group.values) {
        next.push({
          key: `${entry.key}|${value.id}`,
          selectedOptions: [...entry.selectedOptions, { groupId: group.id, valueId: value.id }],
        })
      }
    }
    acc = next
  }
  return acc
}

export function ProductEditorPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { data: categories = [] } = useCategories()
  const { data: products = [] } = useProducts({ includeInactive: true })
  const createProduct = useCreateProduct()
  const updateProduct = useUpdateProduct()
  const editing = id ? products.find((product) => product.id === id) : undefined
  useDocumentTitle(id ? 'تعديل منتج | لوحة تحكم أركان' : 'منتج جديد | لوحة تحكم أركان')

  const [name, setName] = useState('')
  const [slug, setSlug] = useState('')
  const [description, setDescription] = useState('')
  const [shortDescription, setShortDescription] = useState('')
  const [categoryId, setCategoryId] = useState('')
  const [images, setImages] = useState('')
  const [tags, setTags] = useState('')
  const [isActive, setIsActive] = useState(true)
  const [isFeatured, setIsFeatured] = useState(false)
  const [groups, setGroups] = useState<DraftGroup[]>([])
  const [variants, setVariants] = useState<DraftVariant[]>([{ key: 'single', selectedOptions: [], price: 0, isAvailable: true }])
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!editing) return
    setName(editing.name)
    setSlug(editing.slug)
    setDescription(editing.description)
    setShortDescription(editing.shortDescription ?? '')
    setCategoryId(editing.categoryId)
    setImages(editing.images.join('\n'))
    setTags(editing.tags.join('، '))
    setIsActive(editing.isActive)
    setIsFeatured(editing.isFeatured)
    setGroups(
      editing.optionGroups.map((group) => ({
        id: group.id,
        name: group.name,
        values: group.values.map((value) => ({ id: value.id, label: value.label, isAvailable: value.isAvailable })),
      })),
    )
    setVariants(
      editing.variants.map((variant) => ({
        key: variant.selectedOptions.map((selected) => selected.valueId).join('|') || 'single',
        selectedOptions: variant.selectedOptions,
        price: variant.price,
        compareAtPrice: variant.compareAtPrice,
        isAvailable: variant.isAvailable,
      })),
    )
  }, [editing])

  const combos = useMemo(() => combinations(groups), [groups])

  useEffect(() => {
    setVariants((current) => {
      const byKey = new Map(current.map((variant) => [variant.key, variant]))
      return combos.map((combo) => {
        const existing = byKey.get(combo.key) ?? byKey.get('single')
        return {
          key: combo.key,
          selectedOptions: combo.selectedOptions,
          price: existing?.price ?? 0,
          compareAtPrice: existing?.compareAtPrice,
          isAvailable: existing?.isAvailable ?? true,
        }
      })
    })
  }, [combos])

  const labelOf = (selected: { groupId: string; valueId: string }[]) =>
    selected
      .map((entry) => {
        const group = groups.find((item) => item.id === entry.groupId)
        return group?.values.find((value) => value.id === entry.valueId)?.label ?? ''
      })
      .filter(Boolean)
      .join(' · ')

  const addGroup = () => {
    setGroups((current) => [
      ...current,
      { id: newId('grp'), name: '', values: [{ id: newId('val'), label: '', isAvailable: true }] },
    ])
  }

  const save = async () => {
    if (!name.trim() || !categoryId) {
      toast.error('الاسم والقسم مطلوبين')
      return
    }
    setSaving(true)
    const optionGroups: ProductOptionGroup[] = groups
      .filter((group) => group.name.trim() && group.values.some((value) => value.label.trim()))
      .map((group, index) => ({
        id: group.id,
        name: group.name.trim(),
        order: index,
        values: group.values
          .filter((value) => value.label.trim())
          .map((value, valueIndex) => ({
            id: value.id,
            label: value.label.trim(),
            order: valueIndex,
            isAvailable: value.isAvailable,
          })),
      }))

    const builtVariants: ProductVariant[] = variants.map((variant) => ({
      id: newId('var'),
      selectedOptions: variant.selectedOptions,
      price: Number(variant.price) || 0,
      compareAtPrice: variant.compareAtPrice ? Number(variant.compareAtPrice) : undefined,
      isAvailable: variant.isAvailable,
    }))

    const payload: Omit<Product, 'id' | 'createdAt' | 'updatedAt'> = {
      name: name.trim(),
      slug: (slug.trim() || name.trim()).replace(/\s+/g, '-'),
      description,
      shortDescription: shortDescription.trim() || undefined,
      images: images
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean),
      categoryId,
      isActive,
      isFeatured,
      tags: tags
        .split(/[,،]/)
        .map((tag) => tag.trim())
        .filter(Boolean),
      optionGroups,
      variants: builtVariants,
      dataSource: 'manual',
      needs: editing?.needs ?? [],
      rating: editing?.rating ?? 0,
      reviewCount: editing?.reviewCount ?? 0,
      reviews: editing?.reviews ?? [],
      isBestSeller: editing?.isBestSeller ?? false,
    }

    try {
      if (editing) {
        await updateProduct.mutateAsync({ id: editing.id, patch: payload })
        toast.success('تم حفظ التعديلات')
      } else {
        await createProduct.mutateAsync(payload)
        toast.success('تم إضافة المنتج')
      }
      navigate('/dashboard/products')
    } catch {
      toast.error('حصل خطأ أثناء الحفظ')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-bold text-fg">{editing ? 'تعديل منتج' : 'منتج جديد'}</h1>
        <div className="flex gap-2">
          <Button variant="ghost" onClick={() => navigate('/dashboard/products')}>إلغاء</Button>
          <Button onClick={save} loading={saving}>حفظ</Button>
        </div>
      </header>

      <div className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
        <section className="space-y-4 rounded-[1.5rem] border border-line bg-surface p-4">
          <h2 className="text-sm font-semibold text-fg">بيانات المنتج</h2>
          <Field label="اسم المنتج" required>
            <Input value={name} onChange={(event) => setName(event.target.value)} placeholder="مثال: بادي لوشن كانز ٣٠٠ جم" />
          </Field>
          <SlugHint className="mb-1" />
          <Field label="الرابط (slug)" hint="اتركيه فاضي لتوليده من الاسم">
            <Input value={slug} onChange={(event) => setSlug(event.target.value)} placeholder="body-lotion-can" dir="ltr" />
          </Field>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="القسم" required>
              <Select value={categoryId} onChange={(event) => setCategoryId(event.target.value)}>
                <option value="">اختاري القسم</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>{category.name}</option>
                ))}
              </Select>
            </Field>
            <Field label="الوسوم" hint="مفصولة بفاصلة">
              <Input value={tags} onChange={(event) => setTags(event.target.value)} placeholder="ترطيب، جسم" />
            </Field>
          </div>
          <Field label="وصف مختصر">
            <Input value={shortDescription} onChange={(event) => setShortDescription(event.target.value)} />
          </Field>
          <Field label="الوصف الكامل">
            <Textarea value={description} onChange={(event) => setDescription(event.target.value)} rows={5} />
          </Field>
          <Field label="روابط الصور" hint="رابط في كل سطر — استخدمي صور العميل الأصلية">
            <Textarea value={images} onChange={(event) => setImages(event.target.value)} rows={3} dir="ltr" />
          </Field>
          <div className="flex flex-wrap gap-3">
            <label className="flex items-center gap-2 text-sm text-fg-muted">
              <input type="checkbox" checked={isActive} onChange={(event) => setIsActive(event.target.checked)} />
              نشط في المتجر
            </label>
            <label className="flex items-center gap-2 text-sm text-fg-muted">
              <input type="checkbox" checked={isFeatured} onChange={(event) => setIsFeatured(event.target.checked)} />
              منتج مميز
            </label>
          </div>
        </section>

        <section className="space-y-4">
          <div className="rounded-[1.5rem] border border-line bg-surface p-4">
            <h2 className="mb-2 text-sm font-semibold text-fg">معاينة الصورة</h2>
            <ProductImage
              src={images.split('\n')[0]?.trim()}
              alt={name || 'معاينة'}
              className="aspect-square w-full rounded-2xl"
            />
          </div>

          <div className="rounded-[1.5rem] border border-line bg-surface p-4">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-sm font-semibold text-fg">مجموعات الخيارات</h2>
              <Button size="sm" variant="outline" className="gap-1" onClick={addGroup}>
                <Plus className="h-3.5 w-3.5" /> مجموعة
              </Button>
            </div>
            {groups.length === 0 ? (
              <p className="text-xs text-fg-soft">منتج بسيط بدون خيارات. أضيفي مجموعة زي «الحجم» أو «النوع» لو محتاجة.</p>
            ) : (
              <div className="space-y-3">
                {groups.map((group, groupIndex) => (
                  <div key={group.id} className="rounded-2xl border border-line p-3">
                    <div className="flex items-center gap-2">
                      <Input
                        value={group.name}
                        placeholder="اسم المجموعة (مثال: الحجم)"
                        onChange={(event) =>
                          setGroups((current) =>
                            current.map((item, index) =>
                              index === groupIndex ? { ...item, name: event.target.value } : item,
                            ),
                          )
                        }
                      />
                      <button
                        onClick={() => setGroups((current) => current.filter((_, index) => index !== groupIndex))}
                        className="rounded-full p-2 text-fg-soft hover:bg-danger-soft hover:text-danger"
                        aria-label="حذف المجموعة"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                    <div className="mt-2 space-y-2">
                      {group.values.map((value, valueIndex) => (
                        <div key={value.id} className="flex items-center gap-2">
                          <Input
                            value={value.label}
                            placeholder="قيمة (مثال: ١٥٠ مل)"
                            onChange={(event) =>
                              setGroups((current) =>
                                current.map((item, index) =>
                                  index === groupIndex
                                    ? {
                                        ...item,
                                        values: item.values.map((entry, entryIndex) =>
                                          entryIndex === valueIndex ? { ...entry, label: event.target.value } : entry,
                                        ),
                                      }
                                    : item,
                                ),
                              )
                            }
                          />
                          <label className="flex items-center gap-1 text-[0.65rem] text-fg-muted">
                            <input
                              type="checkbox"
                              checked={value.isAvailable}
                              onChange={(event) =>
                                setGroups((current) =>
                                  current.map((item, index) =>
                                    index === groupIndex
                                      ? {
                                          ...item,
                                          values: item.values.map((entry, entryIndex) =>
                                            entryIndex === valueIndex
                                              ? { ...entry, isAvailable: event.target.checked }
                                              : entry,
                                          ),
                                        }
                                      : item,
                                  ),
                                )
                              }
                            />
                            متاح
                          </label>
                          <button
                            onClick={() =>
                              setGroups((current) =>
                                current.map((item, index) =>
                                  index === groupIndex
                                    ? { ...item, values: item.values.filter((_, entryIndex) => entryIndex !== valueIndex) }
                                    : item,
                                ),
                              )
                            }
                            className="rounded-full p-1.5 text-fg-soft hover:bg-danger-soft hover:text-danger"
                            aria-label="حذف القيمة"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ))}
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() =>
                          setGroups((current) =>
                            current.map((item, index) =>
                              index === groupIndex
                                ? { ...item, values: [...item.values, { id: newId('val'), label: '', isAvailable: true }] }
                                : item,
                            ),
                          )
                        }
                      >
                        + إضافة قيمة
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      </div>

      <section className="rounded-[1.5rem] border border-line bg-surface p-4">
        <h2 className="mb-3 text-sm font-semibold text-fg">أسعار التركيبات</h2>
        {variants.length === 0 ? (
          <p className="text-xs text-fg-soft">أضيفي قيمة واحدة على الأقل في كل مجموعة لعرض التركيبات.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] text-right text-xs">
              <thead className="text-fg-soft">
                <tr>
                  <th className="pb-2 font-medium">التركيبة</th>
                  <th className="pb-2 font-medium">السعر</th>
                  <th className="pb-2 font-medium">السعر قبل الخصم</th>
                  <th className="pb-2 font-medium">متاح</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {variants.map((variant, index) => (
                  <tr key={variant.key}>
                    <td className="py-2 text-fg-muted">{labelOf(variant.selectedOptions) || 'المنتج الأساسي'}</td>
                    <td className="py-2">
                      <Input
                        type="number"
                        min={0}
                        value={variant.price}
                        onChange={(event) =>
                          setVariants((current) =>
                            current.map((item, itemIndex) =>
                              itemIndex === index ? { ...item, price: Number(event.target.value) } : item,
                            ),
                          )
                        }
                        className="h-9 w-24"
                      />
                    </td>
                    <td className="py-2">
                      <Input
                        type="number"
                        min={0}
                        value={variant.compareAtPrice ?? ''}
                        onChange={(event) =>
                          setVariants((current) =>
                            current.map((item, itemIndex) =>
                              itemIndex === index
                                ? { ...item, compareAtPrice: event.target.value ? Number(event.target.value) : undefined }
                                : item,
                            ),
                          )
                        }
                        className="h-9 w-24"
                      />
                    </td>
                    <td className="py-2">
                      <input
                        type="checkbox"
                        checked={variant.isAvailable}
                        onChange={(event) =>
                          setVariants((current) =>
                            current.map((item, itemIndex) =>
                              itemIndex === index ? { ...item, isAvailable: event.target.checked } : item,
                            ),
                          )
                        }
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  )
}

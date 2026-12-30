import { useState } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { ImageUploader } from '@/components/ui/ImageUploader'
import { SlugHint } from '@/components/ui/SlugHint'
import { useCategories, useCreateCategory, useDeleteCategory, useUpdateCategory } from '@/hooks/queries'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { Field, Input, Textarea } from '@/components/ui/Field'
import type { Category } from '@/types'

const empty = { name: '', slug: '', description: '', order: 0, isVisible: true, images: [] as string[] }

export function CategoriesAdminPage() {
  const { data: categories = [] } = useCategories()
  const createCategory = useCreateCategory()
  const updateCategory = useUpdateCategory()
  const deleteCategory = useDeleteCategory()
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState<Category | null>(null)
  const [draft, setDraft] = useState(empty)
  useDocumentTitle('الأقسام | لوحة تحكم أركان')

  const startEdit = (category: Category) => {
    setEditing(category)
    setDraft({
      name: category.name,
      slug: category.slug,
      description: category.description ?? '',
      order: category.order,
      isVisible: category.isVisible,
      images: category.images?.length ? category.images : category.image ? [category.image] : [],
    })
    setOpen(true)
  }

  const save = async () => {
    if (!draft.name.trim()) {
      toast.error('اسم القسم مطلوب')
      return
    }
    const payload = {
      name: draft.name.trim(),
      slug: (draft.slug.trim() || draft.name.trim()).replace(/\s+/g, '-'),
      description: draft.description,
      order: Number(draft.order) || 0,
      isVisible: draft.isVisible,
      images: draft.images,
      image: draft.images[0],
    }
    if (editing) {
      await updateCategory.mutateAsync({ id: editing.id, patch: payload })
      toast.success('تم تحديث القسم')
    } else {
      await createCategory.mutateAsync(payload)
      toast.success('تم إضافة القسم')
    }
    setOpen(false)
    setEditing(null)
    setDraft(empty)
  }

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-fg">الأقسام</h1>
          <p className="text-xs text-fg-soft">{categories.length} قسم</p>
        </div>
        <Button
          className="gap-2"
          onClick={() => {
            setEditing(null)
            setDraft(empty)
            setOpen(true)
          }}
        >
          <Plus className="h-4 w-4" /> قسم جديد
        </Button>
      </header>

      <div className="overflow-x-auto rounded-[1.5rem] border border-line bg-surface">
        <table className="w-full min-w-[620px] text-right text-xs">
          <thead className="bg-surface-2/70 text-fg-muted">
            <tr>
              <th className="p-3 font-medium">القسم</th>
              <th className="p-3 font-medium">
                الرابط
                <span className="mt-0.5 block text-[0.6rem] font-normal leading-4 text-fg-soft">
                  بيكمّل عنوان الصفحة، إنجليزي بدون مسافات، وما يتغيّرش بعد النشر
                </span>
              </th>
              <th className="p-3 font-medium">الترتيب</th>
              <th className="p-3 font-medium">الظهور</th>
              <th className="p-3 font-medium">إجراءات</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {categories.map((category) => (
              <tr key={category.id} className="hover:bg-surface-2/40">
                <td className="p-3">
                  <p className="font-semibold text-fg">{category.name}</p>
                  <p className="text-[0.65rem] text-fg-soft">{category.description}</p>
                </td>
                <td className="p-3 text-fg-muted" dir="ltr">{category.slug}</td>
                <td className="num p-3 text-fg-muted">{category.order}</td>
                <td className="p-3">
                  <button
                    onClick={() => updateCategory.mutate({ id: category.id, patch: { isVisible: !category.isVisible } })}
                    className={`rounded-full px-3 py-1 text-[0.65rem] ${category.isVisible ? 'bg-green-100 text-green-700' : 'bg-surface-2 text-fg-muted'}`}
                  >
                    {category.isVisible ? 'ظاهر' : 'مخفي'}
                  </button>
                </td>
                <td className="p-3">
                  <div className="flex items-center gap-2">
                    <button onClick={() => startEdit(category)} className="text-[0.7rem] text-green-700 hover:underline">تعديل</button>
                    <button
                      onClick={() => {
                        if (window.confirm(`حذف قسم ${category.name}؟`)) {
                          deleteCategory.mutate(category.id, { onSuccess: () => toast.success('تم الحذف') })
                        }
                      }}
                      className="rounded-full p-1.5 text-fg-soft hover:bg-danger-soft hover:text-danger"
                      aria-label="حذف"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title={editing ? 'تعديل قسم' : 'قسم جديد'}
        footer={
          <>
            <Button onClick={save}>{editing ? 'حفظ' : 'إضافة'}</Button>
            <Button variant="ghost" onClick={() => setOpen(false)}>إلغاء</Button>
          </>
        }
      >
        <div className="space-y-3">
          <Field label="اسم القسم" required>
            <Input value={draft.name} onChange={(event) => setDraft({ ...draft, name: event.target.value })} />
          </Field>
          <ImageUploader
            images={draft.images}
            onChange={(images) => setDraft({ ...draft, images })}
            max={5}
            label="صور القسم (حتى ٥ صور)"
          />
          <div className="space-y-1">
            <Field label="الرابط" hint="اختياري">
              <Input value={draft.slug} onChange={(event) => setDraft({ ...draft, slug: event.target.value })} dir="ltr" />
            </Field>
            <SlugHint />
          </div>
          <Field label="وصف">
            <Textarea value={draft.description} onChange={(event) => setDraft({ ...draft, description: event.target.value })} />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="الترتيب">
              <Input type="number" value={draft.order} onChange={(event) => setDraft({ ...draft, order: Number(event.target.value) })} />
            </Field>
            <label className="mt-6 flex items-center gap-2 text-sm text-fg-muted">
              <input type="checkbox" checked={draft.isVisible} onChange={(event) => setDraft({ ...draft, isVisible: event.target.checked })} />
              ظاهر في المتجر
            </label>
          </div>
        </div>
      </Modal>
    </div>
  )
}

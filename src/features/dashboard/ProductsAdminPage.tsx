import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Eye, EyeOff, Plus, Search, Star, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { useCategories, useDeleteProduct, useProducts, useUpdateProduct } from '@/hooks/queries'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { ProductImage } from '@/components/ui/ProductImage'
import { isPriceOnRequest, priceRange } from '@/features/products/lib'
import { formatPrice } from '@/lib/format'
import { cn } from '@/lib/cn'

export function ProductsAdminPage() {
  const [search, setSearch] = useState('')
  const [categoryId, setCategoryId] = useState('')
  const { data: products = [], isLoading } = useProducts({ includeInactive: true, search, categoryId: categoryId || undefined })
  const { data: categories = [] } = useCategories()
  const updateProduct = useUpdateProduct()
  const deleteProduct = useDeleteProduct()
  useDocumentTitle('المنتجات | لوحة تحكم أركان')

  const categoryName = useMemo(
    () => (id: string) => categories.find((category) => category.id === id)?.name ?? '—',
    [categories],
  )

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-fg">المنتجات</h1>
          <p className="text-xs text-fg-soft">{products.length} منتج (بيانات تجريبية)</p>
        </div>
        <Link to="/dashboard/products/new">
          <Button className="gap-2">
            <Plus className="h-4 w-4" /> منتج جديد
          </Button>
        </Link>
      </header>

      <div className="flex flex-col gap-2 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-fg-soft" />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="ابحث بالاسم..."
            className="h-11 w-full rounded-2xl border border-line bg-surface pr-10 pl-4 text-sm outline-none focus:border-green-600"
          />
        </div>
        <select
          value={categoryId}
          onChange={(event) => setCategoryId(event.target.value)}
          className="h-11 rounded-2xl border border-line bg-surface px-4 text-sm outline-none focus:border-green-600"
        >
          <option value="">كل الأقسام</option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </select>
      </div>

      <div className="overflow-x-auto rounded-[1.5rem] border border-line bg-surface">
        <table className="w-full min-w-[820px] text-right text-xs">
          <thead className="bg-surface-2/70 text-fg-muted">
            <tr>
              <th className="p-3 font-medium">المنتج</th>
              <th className="p-3 font-medium">القسم</th>
              <th className="p-3 font-medium">السعر</th>
              <th className="p-3 font-medium">الاختيارات</th>
              <th className="p-3 font-medium">التقييم</th>
              <th className="p-3 font-medium">المصدر</th>
              <th className="p-3 font-medium">الحالة</th>
              <th className="p-3 font-medium">إجراءات</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {isLoading ? (
              <tr>
                <td colSpan={8} className="p-6 text-center text-fg-soft">جاري التحميل...</td>
              </tr>
            ) : products.length === 0 ? (
              <tr>
                <td colSpan={8} className="p-6 text-center text-fg-soft">مفيش منتجات مطابقة</td>
              </tr>
            ) : (
              products.map((product) => {
                const range = priceRange(product)
                return (
                  <tr key={product.id} className="hover:bg-surface-2/40">
                    <td className="p-3">
                      <div className="flex items-center gap-2">
                        <ProductImage src={product.images[0]} alt={product.name} className="h-10 w-10 rounded-xl" />
                        <div>
                          <p className="font-semibold text-fg">{product.name}</p>
                          <p className="text-[0.65rem] text-fg-soft">{product.slug}</p>
                        </div>
                      </div>
                    </td>
                    <td className="p-3 text-fg-muted">{categoryName(product.categoryId)}</td>
                    <td className="num p-3 text-fg-muted">
                      {isPriceOnRequest(product)
                        ? 'عند التواصل'
                        : range.min === range.max
                          ? formatPrice(range.min)
                          : `${formatPrice(range.min)} - ${formatPrice(range.max)}`}
                    </td>
                    <td className="p-3 text-fg-muted">
                      {product.optionGroups.length > 0
                        ? product.optionGroups.map((group) => group.name).join(' / ')
                        : 'بدون'}
                    </td>
                    <td className="p-3">
                      <div className="flex items-center gap-1 text-[0.7rem] text-fg-muted">
                        <Star className="h-3 w-3 fill-gold-500 text-gold-500" />
                        <span className="num">{product.rating.toFixed(1)}</span>
                        <span className="text-fg-soft">({product.reviewCount})</span>
                      </div>
                    </td>
                    <td className="p-3">
                      <Badge tone={product.dataSource === 'instagram' ? 'green' : 'muted'}>
                        {product.dataSource === 'instagram' ? 'من إنستجرام' : 'تجريبي'}
                      </Badge>
                    </td>
                    <td className="p-3">
                      <div className="flex flex-wrap gap-1">
                        <Badge tone={product.isActive ? 'green' : 'muted'}>{product.isActive ? 'نشط' : 'مخفي'}</Badge>
                        {product.isFeatured ? <Badge tone="gold">مميز</Badge> : null}
                      </div>
                    </td>
                    <td className="p-3">
                      <div className="flex items-center gap-1">
                        <button
                          title="إظهار/إخفاء"
                          onClick={() => {
                            updateProduct.mutate(
                              { id: product.id, patch: { isActive: !product.isActive } },
                              { onSuccess: () => toast.success('تم التحديث') },
                            )
                          }}
                          className={cn(
                            'rounded-full p-1.5 transition-colors',
                            product.isActive ? 'text-green-700 hover:bg-green-100' : 'text-fg-soft hover:bg-surface-2',
                          )}
                        >
                          {product.isActive ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                        </button>
                        <button
                          title="تمييز"
                          onClick={() =>
                            updateProduct.mutate({ id: product.id, patch: { isFeatured: !product.isFeatured } })
                          }
                          className={cn(
                            'rounded-full p-1.5 transition-colors',
                            product.isFeatured ? 'text-gold-600 hover:bg-gold-100' : 'text-fg-soft hover:bg-surface-2',
                          )}
                        >
                          <Star className="h-3.5 w-3.5" />
                        </button>
                        <Link to={`/dashboard/products/${product.id}`} className="rounded-full p-1.5 text-fg-soft hover:bg-surface-2">
                          <span className="text-[0.65rem]">تعديل</span>
                        </Link>
                        <button
                          title="حذف"
                          onClick={() => {
                            if (window.confirm(`حذف ${product.name}؟`)) {
                              deleteProduct.mutate(product.id, { onSuccess: () => toast.success('تم الحذف') })
                            }
                          }}
                          className="rounded-full p-1.5 text-fg-soft transition-colors hover:bg-danger-soft hover:text-danger"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              })
            )}
          </tbody>
        </table>
      </div>
      <p className="text-[0.65rem] text-fg-soft">
        المنتجات المعلَّمة «من إنستجرام» أسعارها وأسماؤها مأخوذة من منشورات العميل. الباقي بيانات تجريبية للعرض فقط.
      </p>
    </div>
  )
}

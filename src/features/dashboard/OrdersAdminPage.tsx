import { useState } from 'react'
import { useOrders, useUpdateOrderStatus } from '@/hooks/queries'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { Badge } from '@/components/ui/Badge'
import { Drawer } from '@/components/ui/Drawer'
import { Button } from '@/components/ui/Button'
import { formatDateTime, formatPrice } from '@/lib/format'
import { orderStatusLabel, orderStatusTone, orderStatuses } from './statuses'
import type { Order, OrderStatus } from '@/types'

export function OrdersAdminPage() {
  const { data: orders = [] } = useOrders()
  const updateStatus = useUpdateOrderStatus()
  const [selected, setSelected] = useState<Order | null>(null)
  const [statusFilter, setStatusFilter] = useState<OrderStatus | ''>('')
  useDocumentTitle('الطلبات | لوحة تحكم أركان')

  const filtered = statusFilter ? orders.filter((order) => order.status === statusFilter) : orders

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-ink-800">الطلبات</h1>
          <p className="text-xs text-charcoal-400">
            طلبات تجريبية لعرض تجربة الإدارة — لا تصل تلقائيًا من واتساب.
          </p>
        </div>
        <select
          value={statusFilter}
          onChange={(event) => setStatusFilter(event.target.value as OrderStatus | '')}
          className="h-10 rounded-2xl border border-charcoal/15 bg-white px-4 text-xs outline-none"
        >
          <option value="">كل الحالات</option>
          {orderStatuses.map((status) => (
            <option key={status} value={status}>{orderStatusLabel(status)}</option>
          ))}
        </select>
      </header>

      <div className="overflow-x-auto rounded-[1.5rem] border border-cream-200 bg-white">
        <table className="w-full min-w-[760px] text-right text-xs">
          <thead className="bg-cream/60 text-charcoal-500">
            <tr>
              <th className="p-3 font-medium">رقم الطلب</th>
              <th className="p-3 font-medium">العميل</th>
              <th className="p-3 font-medium">الهاتف</th>
              <th className="p-3 font-medium">التاريخ</th>
              <th className="p-3 font-medium">الإجمالي</th>
              <th className="p-3 font-medium">الحالة</th>
              <th className="p-3 font-medium">تعديل</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-cream-200">
            {filtered.map((order) => (
              <tr key={order.id} className="hover:bg-cream/30">
                <td className="p-3">
                  <button onClick={() => setSelected(order)} className="num font-semibold text-green-700 hover:underline">
                    {order.number}
                  </button>
                </td>
                <td className="p-3 text-charcoal-600">{order.customer.name}</td>
                <td className="num p-3 text-charcoal-500" dir="ltr">{order.customer.phone}</td>
                <td className="p-3 text-charcoal-400">{formatDateTime(order.createdAt)}</td>
                <td className="num p-3 text-charcoal-600">{formatPrice(order.totals.total)}</td>
                <td className="p-3"><Badge tone={orderStatusTone(order.status)}>{orderStatusLabel(order.status)}</Badge></td>
                <td className="p-3">
                  <select
                    value={order.status}
                    onChange={(event) =>
                      updateStatus.mutate({ id: order.id, status: event.target.value as OrderStatus })
                    }
                    className="rounded-xl border border-charcoal/15 bg-white px-2 py-1 text-[0.7rem] outline-none"
                  >
                    {orderStatuses.map((status) => (
                      <option key={status} value={status}>{orderStatusLabel(status)}</option>
                    ))}
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Drawer open={Boolean(selected)} onClose={() => setSelected(null)} title={selected ? `طلب ${selected.number}` : 'طلب'}>
        {selected ? (
          <div className="space-y-4 text-xs">
            <div className="rounded-2xl bg-cream p-3">
              <p className="font-semibold text-ink-800">{selected.customer.name}</p>
              <p className="num text-charcoal-500" dir="ltr">{selected.customer.phone}</p>
              <p className="mt-1 leading-6 text-charcoal-500">
                {selected.customer.governorate} — {selected.customer.area}
                <br />
                {selected.customer.address}
              </p>
              {selected.customer.notes ? <p className="mt-1 text-charcoal-400">ملاحظات: {selected.customer.notes}</p> : null}
            </div>

            <ul className="space-y-2">
              {selected.items.map((item, index) => (
                <li key={index} className="flex items-start justify-between gap-2 border-b border-cream-200 pb-2">
                  <div>
                    <p className="font-semibold text-ink-800">{item.name}</p>
                    <p className="text-charcoal-400">
                      {item.options.map((option) => option.valueLabel).join(' · ')} — الكمية {item.quantity}
                    </p>
                  </div>
                  <span className="num shrink-0 text-charcoal-600">{formatPrice(item.lineTotal)}</span>
                </li>
              ))}
            </ul>

            <dl className="space-y-1">
              <div className="flex justify-between"><dt className="text-charcoal-500">المنتجات</dt><dd className="num">{formatPrice(selected.totals.itemsSubtotal)}</dd></div>
              {selected.totals.productDiscount > 0 ? (
                <div className="flex justify-between text-green-700"><dt>خصم المنتجات</dt><dd className="num">-{formatPrice(selected.totals.productDiscount)}</dd></div>
              ) : null}
              {selected.totals.bundleSavings > 0 ? (
                <div className="flex justify-between text-green-700"><dt>توفير الباقات</dt><dd className="num">-{formatPrice(selected.totals.bundleSavings)}</dd></div>
              ) : null}
              <div className="flex justify-between"><dt className="text-charcoal-500">التوصيل</dt><dd className="num">{selected.totals.deliveryFee === 0 ? 'مجاني' : formatPrice(selected.totals.deliveryFee)}</dd></div>
              <div className="flex justify-between border-t border-cream-200 pt-2 text-sm font-bold text-ink-800"><dt>الإجمالي</dt><dd className="num">{formatPrice(selected.totals.total)}</dd></div>
            </dl>

            <div className="flex flex-wrap gap-2">
              {orderStatuses.map((status) => (
                <Button
                  key={status}
                  size="sm"
                  variant={selected.status === status ? 'primary' : 'outline'}
                  onClick={() => {
                    updateStatus.mutate({ id: selected.id, status })
                    setSelected({ ...selected, status })
                  }}
                >
                  {orderStatusLabel(status)}
                </Button>
              ))}
            </div>
          </div>
        ) : null}
      </Drawer>
    </div>
  )
}

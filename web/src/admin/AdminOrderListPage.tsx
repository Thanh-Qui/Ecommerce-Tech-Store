import type { FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useSearchParams } from 'react-router'
import ErrorBox from '../components/ErrorBox.tsx'
import OrderStatusBadge from '../components/OrderStatusBadge.tsx'
import Pagination from '../components/Pagination.tsx'
import { formatDateTime, formatPrice } from '../lib/format.ts'
import { STATUS_LABELS } from '../lib/order-status.ts'
import type { OrderStatus } from '../lib/types.ts'
import { ADMIN_ORDERS_PAGE_SIZE, useAdminOrders } from './admin-orders.ts'
import { ADMIN_INPUT } from './product-form.ts'

const STATUSES = Object.keys(STATUS_LABELS) as OrderStatus[]

// /admin/don-hang?status=pending&q=0901&page=2
export default function AdminOrderListPage() {
  const { t } = useTranslation()
  const [searchParams, setSearchParams] = useSearchParams()
  const statusParam = searchParams.get('status')
  const status = STATUSES.find((s) => s === statusParam)
  const q = searchParams.get('q') ?? ''
  const page = Math.max(1, Number(searchParams.get('page')) || 1)
  const { data, isPending, isError, error, refetch, isPlaceholderData } = useAdminOrders({
    status,
    q: q || undefined,
    page,
  })

  function update(changes: Record<string, string>) {
    const next = new URLSearchParams(searchParams)
    for (const [key, value] of Object.entries(changes)) {
      if (value) next.set(key, value)
      else next.delete(key)
    }
    if (!('page' in changes)) next.delete('page')
    setSearchParams(next)
  }

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    update({ q: String(new FormData(event.currentTarget).get('q') ?? '').trim() })
  }

  const tab = (active: boolean) =>
    `rounded-full px-3 py-1 text-sm ${active ? 'bg-slate-900 text-white' : 'bg-white hover:bg-slate-200'}`

  return (
    <section className="space-y-4">
      <h1 className="text-xl font-bold">
        {t('Đơn hàng')} {data && <span className="text-slate-400">({data.total})</span>}
      </h1>

      <div className="flex flex-wrap gap-2" role="tablist" aria-label={t('Lọc theo trạng thái')}>
        <button
          type="button"
          role="tab"
          aria-selected={!status}
          className={tab(!status)}
          onClick={() => update({ status: '' })}
        >
          {t('Tất cả')}
        </button>
        {STATUSES.map((s) => (
          <button
            key={s}
            type="button"
            role="tab"
            aria-selected={status === s}
            className={tab(status === s)}
            onClick={() => update({ status: s })}
          >
            {t(STATUS_LABELS[s])}
          </button>
        ))}
      </div>

      <form key={q} onSubmit={handleSearch}>
        <input
          name="q"
          defaultValue={q}
          placeholder={t('Mã đơn, số điện thoại hoặc tên người nhận...')}
          className={ADMIN_INPUT}
        />
      </form>

      {isError && <ErrorBox error={error} onRetry={() => refetch()} />}
      {isPending && <div className="h-64 animate-pulse rounded-xl bg-slate-200" />}

      {data && (
        <div className={`overflow-x-auto rounded-xl bg-white shadow-sm ${isPlaceholderData ? 'opacity-50' : ''}`}>
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-left text-slate-500">
              <tr>
                <th className="p-3">{t('Mã đơn')}</th>
                <th className="p-3">{t('Ngày đặt')}</th>
                <th className="p-3">{t('Người nhận')}</th>
                <th className="p-3 text-right">{t('Tổng tiền')}</th>
                <th className="p-3">{t('Trạng thái')}</th>
              </tr>
            </thead>
            <tbody>
              {data.items.map((order) => (
                <tr key={order.id} className="border-t border-slate-100">
                  <td className="p-3">
                    <Link to={`/admin/don-hang/${order.code}`} className="font-mono font-medium text-brand-600 hover:underline">
                      {order.code}
                    </Link>
                  </td>
                  <td className="p-3 whitespace-nowrap">{formatDateTime(order.createdAt)}</td>
                  <td className="p-3">
                    {order.shippingName}
                    <span className="block text-xs text-slate-500">{order.shippingPhone}</span>
                  </td>
                  <td className="p-3 text-right">{formatPrice(order.total)}</td>
                  <td className="p-3">
                    <OrderStatusBadge status={order.status} />
                  </td>
                </tr>
              ))}
              {data.items.length === 0 && (
                <tr>
                  <td colSpan={5} className="p-6 text-center text-slate-500">
                    {t('Không có đơn hàng phù hợp.')}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {data && (
        <Pagination
          page={page}
          totalPages={Math.ceil(data.total / ADMIN_ORDERS_PAGE_SIZE)}
          onChange={(next) => update({ page: String(next) })}
        />
      )}
    </section>
  )
}

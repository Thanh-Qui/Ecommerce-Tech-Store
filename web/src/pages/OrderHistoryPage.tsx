import { useTranslation } from 'react-i18next'
import { Link, useSearchParams } from 'react-router'
import ErrorBox from '../components/ErrorBox.tsx'
import OrderStatusBadge from '../components/OrderStatusBadge.tsx'
import Pagination from '../components/Pagination.tsx'
import { formatPrice } from '../lib/format.ts'
import { formatDateTime } from '../lib/order-status.ts'
import { ORDERS_PAGE_SIZE, useMyOrders } from '../lib/orders.ts'

// /tai-khoan/don-hang?page=2 (behind <RequireAuth>)
export default function OrderHistoryPage() {
  const { t } = useTranslation()
  const [searchParams, setSearchParams] = useSearchParams()
  const page = Math.max(1, Number(searchParams.get('page')) || 1)
  const { data, isPending, isError, error, refetch, isPlaceholderData } = useMyOrders(page)

  return (
    <section className="mx-auto max-w-3xl">
      <div className="mb-4 flex items-baseline justify-between">
        <h1 className="text-xl font-bold">{t('Đơn hàng của tôi')}</h1>
        <Link to="/tai-khoan" className="text-sm text-brand-600 hover:underline">
          ‹ {t('Tài khoản')}
        </Link>
      </div>

      {isPending && <div className="h-40 animate-pulse rounded-2xl bg-slate-200" aria-busy="true" />}
      {isError && <ErrorBox error={error} onRetry={() => refetch()} />}

      {data && data.total === 0 && (
        <div className="rounded-2xl bg-white p-8 text-center shadow-sm">
          <p className="text-slate-500">{t('Bạn chưa có đơn hàng nào.')}</p>
          <Link to="/san-pham" className="mt-3 inline-block text-brand-600 underline">
            {t('Bắt đầu mua sắm')}
          </Link>
        </div>
      )}

      {data && data.total > 0 && (
        <>
          <ul className={`space-y-3 ${isPlaceholderData ? 'opacity-50' : ''}`}>
            {data.items.map((order) => (
              <li key={order.id}>
                <Link
                  to={`/tai-khoan/don-hang/${order.code}`}
                  className="block rounded-2xl bg-white p-4 shadow-sm transition hover:shadow-md"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono font-semibold">{order.code}</span>
                    <OrderStatusBadge status={order.status} />
                  </div>
                  <p className="mt-1 text-sm text-slate-500">{formatDateTime(order.createdAt)}</p>
                  <p className="mt-2 line-clamp-1 text-sm">
                    {order.items.map((item) => `${item.productName} × ${item.quantity}`).join(', ')}
                  </p>
                  <p className="mt-1 text-right font-semibold text-red-600">{formatPrice(order.total)}</p>
                </Link>
              </li>
            ))}
          </ul>
          <Pagination
            page={page}
            totalPages={Math.ceil(data.total / ORDERS_PAGE_SIZE)}
            onChange={(next) => setSearchParams({ page: String(next) })}
          />
        </>
      )}
    </section>
  )
}

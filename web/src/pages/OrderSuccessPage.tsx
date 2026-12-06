import { useTranslation } from 'react-i18next'
import { Link, useParams } from 'react-router'
import ErrorBox from '../components/ErrorBox.tsx'
import { formatPrice } from '../lib/format.ts'
import { useMyOrder } from '../lib/orders.ts'

// /dat-hang-thanh-cong/:code. Reads the order from the API (or the cache filled by
// useCreateOrder), so a reload still works.
export default function OrderSuccessPage() {
  const { t } = useTranslation()
  const { code = '' } = useParams()
  const { data: order, isPending, isError, error, refetch } = useMyOrder(code)

  if (isPending) return <div className="h-64 animate-pulse rounded-2xl bg-slate-200" aria-busy="true" />
  if (isError) return <ErrorBox error={error} onRetry={() => refetch()} />

  return (
    <section className="mx-auto max-w-lg rounded-2xl bg-white p-8 text-center shadow-sm">
      <p className="text-5xl">✓</p>
      <h1 className="mt-2 text-2xl font-bold text-emerald-700">{t('Đặt hàng thành công')}</h1>
      <p className="mt-2 text-slate-600">
        {t('Mã đơn hàng:')} <strong className="font-mono text-slate-900">{order.code}</strong>
      </p>
      <p className="mt-1 text-slate-600">
        {t('Tổng thanh toán:')} <strong className="text-red-600">{formatPrice(order.total)}</strong>
      </p>

      {order.paymentMethod === 'bank_transfer' ? (
        <div className="mt-6 rounded-lg bg-brand-50 p-4 text-left text-sm">
          <p className="font-semibold">{t('Chuyển khoản tới:')}</p>
          {/* Sample account for the learning project */}
          <p>{t('Ngân hàng TechBank - STK 0123 456 789 - CTY TECHSTORE')}</p>
          <p>
            {t('Nội dung chuyển khoản:')} <strong className="font-mono">{order.code}</strong>
          </p>
        </div>
      ) : (
        <p className="mt-6 text-sm text-slate-500">
          {t('Bạn sẽ thanh toán khi nhận hàng. Chúng tôi sẽ gọi xác nhận sớm.')}
        </p>
      )}

      <div className="mt-6 flex justify-center gap-4 text-sm">
        <Link to={`/tai-khoan/don-hang/${order.code}`} className="rounded-lg border border-slate-300 px-4 py-2">
          {t('Xem đơn hàng')}
        </Link>
        <Link to="/san-pham" className="rounded-lg bg-brand-600 px-4 py-2 font-medium text-white">
          {t('Tiếp tục mua sắm')}
        </Link>
      </div>
    </section>
  )
}

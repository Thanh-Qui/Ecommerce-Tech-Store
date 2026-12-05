import { useState } from 'react'
import { Link } from 'react-router'
import ErrorBox from '../components/ErrorBox.tsx'
import OrderStatusBadge from '../components/OrderStatusBadge.tsx'
import { formatPrice } from '../lib/format.ts'
import { STATUS_LABELS } from '../lib/order-status.ts'
import type { OrderStatus } from '../lib/types.ts'
import { lastDays, useReportSummary, useRevenueByDay, useTopProducts, type DayRange } from './admin-reports.ts'
import { ADMIN_INPUT } from './product-form.ts'
import RevenueChart from './RevenueChart.tsx'

const PRESETS = [7, 30, 90]
const STATUSES = Object.keys(STATUS_LABELS) as OrderStatus[]

// /admin: key figures, revenue per day, best sellers for a range of days
export default function AdminDashboardPage() {
  const [range, setRange] = useState<DayRange>(() => lastDays(30))
  const summary = useReportSummary(range)
  const revenue = useRevenueByDay(range)
  const top = useTopProducts(range)

  // Any failed report (e.g. 400 "Khoảng thời gian tối đa 1 năm") is shown once, on top
  const error = summary.error ?? revenue.error ?? top.error
  const hasRevenue = (summary.data?.revenue ?? 0) > 0

  const cards = summary.data
    ? [
        { label: 'Doanh thu', value: formatPrice(summary.data.revenue) },
        { label: 'Đơn hoàn thành', value: summary.data.completedOrders.toLocaleString('vi-VN') },
        { label: 'Giá trị trung bình / đơn', value: formatPrice(summary.data.averageOrderValue) },
        { label: 'Sản phẩm đã bán', value: summary.data.itemsSold.toLocaleString('vi-VN') },
      ]
    : []

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="text-xl font-bold">Tổng quan</h1>
        <div className="flex flex-wrap items-end gap-2 text-sm">
          {PRESETS.map((days) => (
            <button
              key={days}
              type="button"
              onClick={() => setRange(lastDays(days))}
              className="rounded-lg bg-white px-3 py-2 hover:bg-slate-200"
            >
              {days} ngày
            </button>
          ))}
          <label>
            Từ ngày
            <input
              type="date"
              value={range.from}
              max={range.to}
              onChange={(e) => e.target.value && setRange({ ...range, from: e.target.value })}
              className={ADMIN_INPUT}
            />
          </label>
          <label>
            Đến ngày
            <input
              type="date"
              value={range.to}
              min={range.from}
              onChange={(e) => e.target.value && setRange({ ...range, to: e.target.value })}
              className={ADMIN_INPUT}
            />
          </label>
        </div>
      </div>

      {error && <ErrorBox error={error} />}

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {summary.isPending
          ? Array.from({ length: 4 }, (_, i) => <div key={i} className="h-24 animate-pulse rounded-xl bg-slate-200" />)
          : cards.map((card) => (
              <div key={card.label} className="rounded-xl bg-white p-4 shadow-sm">
                <p className="text-sm text-slate-500">{card.label}</p>
                <p className="mt-1 text-xl font-bold">{card.value}</p>
              </div>
            ))}
      </div>

      {summary.data && (
        <div className="flex flex-wrap items-center gap-3 rounded-xl bg-white p-4 text-sm shadow-sm">
          <span className="text-slate-500">Đơn theo trạng thái:</span>
          {STATUSES.map((status) => (
            <Link key={status} to={`/admin/don-hang?status=${status}`} className="flex items-center gap-1">
              <OrderStatusBadge status={status} />
              <strong>{summary.data.ordersByStatus[status] ?? 0}</strong>
            </Link>
          ))}
        </div>
      )}

      <section className="rounded-xl bg-white p-4 shadow-sm">
        <h2 className="mb-3 font-semibold">Doanh thu theo ngày (đơn hoàn thành)</h2>
        {revenue.isPending && <div className="h-72 animate-pulse rounded-lg bg-slate-100" />}
        {revenue.data && hasRevenue && <RevenueChart data={revenue.data} />}
        {revenue.data && summary.data && !hasRevenue && (
          <p className="py-16 text-center text-slate-500">Chưa có đơn hoàn thành trong khoảng thời gian này.</p>
        )}
      </section>

      <section className="rounded-xl bg-white p-4 shadow-sm">
        <h2 className="mb-3 font-semibold">Sản phẩm bán chạy</h2>
        {top.data && top.data.length === 0 && <p className="py-6 text-center text-slate-500">Chưa có dữ liệu.</p>}
        {top.data && top.data.length > 0 && (
          <table className="w-full text-sm">
            <thead className="text-left text-slate-500">
              <tr>
                <th className="py-2">#</th>
                <th className="py-2">Sản phẩm</th>
                <th className="py-2 text-right">Đã bán</th>
                <th className="py-2 text-right">Doanh thu</th>
              </tr>
            </thead>
            <tbody>
              {top.data.map((product, index) => (
                <tr key={product.productId} className="border-t border-slate-100">
                  <td className="py-2 text-slate-400">{index + 1}</td>
                  <td className="py-2">
                    <Link to={`/admin/san-pham/${product.productId}`} className="flex items-center gap-3 hover:underline">
                      <img src={product.thumbnailUrl ?? ''} alt="" className="h-10 w-10 rounded bg-slate-100 object-cover" />
                      {product.name}
                    </Link>
                  </td>
                  <td className="py-2 text-right">{product.quantity}</td>
                  <td className="py-2 text-right">{formatPrice(product.revenue)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </div>
  )
}

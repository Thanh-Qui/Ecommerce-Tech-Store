import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { formatPrice } from '../lib/format.ts'
import type { DailyRevenue } from './admin-reports.ts'

// "2026-11-05" -> "05/11"
const shortDate = (date: string) => `${date.slice(8, 10)}/${date.slice(5, 7)}`

// 125000000 -> "125tr", 1500000000 -> "1,5 tỷ": short labels for the Y axis
function compactVnd(value: number): string {
  if (value >= 1_000_000_000) return `${(value / 1_000_000_000).toLocaleString('vi-VN', { maximumFractionDigits: 1 })} tỷ`
  if (value >= 1_000_000) return `${Math.round(value / 1_000_000)}tr`
  return String(value)
}

// One bar per day. recharts draws SVG from plain data: [{ date, revenue, orders }, ...]
export default function RevenueChart({ data }: { data: DailyRevenue[] }) {
  return (
    // ResponsiveContainer: the chart takes the width of its parent (phone or desktop)
    <ResponsiveContainer width="100%" height={300}>
      <BarChart data={data} margin={{ top: 8, right: 8, left: 8, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" vertical={false} />
        <XAxis dataKey="date" tickFormatter={shortDate} tick={{ fontSize: 12 }} minTickGap={16} />
        <YAxis tickFormatter={compactVnd} tick={{ fontSize: 12 }} width={56} />
        <Tooltip
          labelFormatter={(label) => `Ngày ${shortDate(String(label))}`}
          formatter={(value) => [formatPrice(Number(value)), 'Doanh thu']}
        />
        <Bar dataKey="revenue" fill="#f59e0b" radius={[4, 4, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  )
}

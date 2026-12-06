import { useTranslation } from 'react-i18next'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { currentLanguage } from '../i18n/index.ts'
import { formatNumber, formatPrice } from '../lib/format.ts'
import type { DailyRevenue } from './admin-reports.ts'

// "2026-11-05" -> "05/11" (vi) or "11/05" (en). UTC on both sides so the day never shifts.
const shortDate = (date: string) =>
  new Date(`${date}T00:00:00Z`).toLocaleDateString(currentLanguage() === 'en' ? 'en-US' : 'vi-VN', {
    day: '2-digit',
    month: '2-digit',
    timeZone: 'UTC',
  })

// One bar per day. recharts draws SVG from plain data: [{ date, revenue, orders }, ...]
export default function RevenueChart({ data }: { data: DailyRevenue[] }) {
  const { t } = useTranslation()

  // 125000000 -> "125tr" / "125M", 1500000000 -> "1,5 tỷ" / "1.5B": short labels for the Y axis
  function compactVnd(value: number): string {
    if (value >= 1_000_000_000) {
      return t('{{n}} tỷ', { n: formatNumber(value / 1_000_000_000, { maximumFractionDigits: 1 }) })
    }
    if (value >= 1_000_000) return t('{{n}}tr', { n: Math.round(value / 1_000_000) })
    return String(value)
  }

  return (
    // ResponsiveContainer: the chart takes the width of its parent (phone or desktop)
    <ResponsiveContainer width="100%" height={300}>
      <BarChart data={data} margin={{ top: 8, right: 8, left: 8, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" vertical={false} />
        <XAxis dataKey="date" tickFormatter={shortDate} tick={{ fontSize: 12 }} minTickGap={16} />
        <YAxis tickFormatter={compactVnd} tick={{ fontSize: 12 }} width={56} />
        <Tooltip
          labelFormatter={(label) => t('Ngày {{date}}', { date: shortDate(String(label)) })}
          formatter={(value) => [formatPrice(Number(value)), t('Doanh thu')]}
        />
        <Bar dataKey="revenue" fill="#d70018" radius={[4, 4, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  )
}

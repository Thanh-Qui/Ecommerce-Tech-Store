import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { api } from '../lib/api.ts'
import type { OrderStatus } from '../lib/types.ts'

// Shapes returned by server/src/reports/reports.service.ts
export type ReportSummary = {
  from: string
  to: string
  revenue: number // completed orders only
  completedOrders: number
  averageOrderValue: number
  itemsSold: number
  ordersByStatus: Partial<Record<OrderStatus, number>>
}

export type DailyRevenue = { date: string; orders: number; revenue: number }

export type TopProduct = {
  productId: number
  name: string
  slug: string
  thumbnailUrl: string | null
  quantity: number
  revenue: number
}

// Days are "YYYY-MM-DD" in Vietnam time, both included (same rule as the API)
export type DayRange = { from: string; to: string }

const DAY_MS = 24 * 60 * 60 * 1000
const VIETNAM_OFFSET_MS = 7 * 60 * 60 * 1000

// Today in Vietnam, whatever the time zone of this computer
export function vietnamToday(): string {
  return new Date(Date.now() + VIETNAM_OFFSET_MS).toISOString().slice(0, 10)
}

// "2026-11-12" minus 29 days -> "2026-10-14" (a 30-day range, today included)
export function lastDays(days: number): DayRange {
  const to = vietnamToday()
  const from = new Date(Date.parse(to) - (days - 1) * DAY_MS).toISOString().slice(0, 10)
  return { from, to }
}

export function useReportSummary(range: DayRange) {
  return useQuery({
    queryKey: ['admin', 'reports', 'summary', range],
    queryFn: () => api<ReportSummary>('/admin/reports/summary', { params: range }),
    placeholderData: keepPreviousData,
  })
}

export function useRevenueByDay(range: DayRange) {
  return useQuery({
    queryKey: ['admin', 'reports', 'revenue-by-day', range],
    queryFn: () => api<DailyRevenue[]>('/admin/reports/revenue-by-day', { params: range }),
    placeholderData: keepPreviousData,
  })
}

export function useTopProducts(range: DayRange, limit = 5) {
  return useQuery({
    queryKey: ['admin', 'reports', 'top-products', range, limit],
    queryFn: () => api<TopProduct[]>('/admin/reports/top-products', { params: { ...range, limit } }),
    placeholderData: keepPreviousData,
  })
}

import type { OrderStatus, PaymentMethod } from './types.ts'

// What the customer reads for each status stored in Orders.status
export const STATUS_LABELS: Record<OrderStatus, string> = {
  pending: 'Chờ xác nhận',
  confirmed: 'Đã xác nhận',
  shipping: 'Đang giao',
  completed: 'Hoàn thành',
  cancelled: 'Đã huỷ',
}

// Tailwind colors of the status badge
export const STATUS_COLORS: Record<OrderStatus, string> = {
  pending: 'bg-amber-100 text-amber-800',
  confirmed: 'bg-sky-100 text-sky-800',
  shipping: 'bg-indigo-100 text-indigo-800',
  completed: 'bg-emerald-100 text-emerald-800',
  cancelled: 'bg-slate-200 text-slate-600',
}

// Copy of NEXT_STATUSES in server/src/orders/orders.service.ts: which status may follow which.
// The server checks it again (409); here it only decides which buttons to show.
export const NEXT_STATUSES: Record<OrderStatus, OrderStatus[]> = {
  pending: ['confirmed', 'cancelled'],
  confirmed: ['shipping', 'cancelled'],
  shipping: ['completed'],
  completed: [],
  cancelled: [],
}

// Text of the admin button that moves an order TO this status
export const ACTION_LABELS: Record<OrderStatus, string> = {
  pending: '',
  confirmed: 'Xác nhận đơn',
  shipping: 'Bắt đầu giao hàng',
  completed: 'Đã giao xong',
  cancelled: 'Huỷ đơn',
}

export const PAYMENT_LABELS: Record<PaymentMethod, string> = {
  cod: 'Thanh toán khi nhận hàng',
  bank_transfer: 'Chuyển khoản',
}

// "2026-11-12T00:20:00Z" (UTC, as stored) -> "07:20 12/11/2026" (in the browser's time zone)
export function formatDateTime(iso: string): string {
  return new Date(iso).toLocaleString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

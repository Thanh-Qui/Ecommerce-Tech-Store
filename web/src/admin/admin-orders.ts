import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '../lib/api.ts'
import type { Order, OrderStatus, Paginated, User } from '../lib/types.ts'

// The admin also sees who placed the order (relations: { user: true } on the server)
export type AdminOrder = Order & { user: User }

export const ADMIN_ORDERS_PAGE_SIZE = 20

export type AdminOrderFilters = { status?: OrderStatus; q?: string; page: number }

export function useAdminOrders(filters: AdminOrderFilters) {
  return useQuery({
    queryKey: ['admin', 'orders', filters],
    queryFn: () =>
      api<Paginated<AdminOrder>>('/admin/orders', { params: { ...filters, limit: ADMIN_ORDERS_PAGE_SIZE } }),
    placeholderData: keepPreviousData,
  })
}

export function useAdminOrder(code: string) {
  return useQuery({
    queryKey: ['admin', 'order', code],
    queryFn: () => api<AdminOrder>(`/admin/orders/${code}`),
  })
}

export function useChangeOrderStatus(code: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (status: OrderStatus) =>
      api<Order>(`/admin/orders/${code}/status`, { method: 'PATCH', body: { status } }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'order', code] })
      queryClient.invalidateQueries({ queryKey: ['admin', 'orders'] })
      // The dashboard (reports) counts orders by status
      queryClient.invalidateQueries({ queryKey: ['admin', 'reports'] })
      // Cancelling gives stock back to the shop
      queryClient.invalidateQueries({ queryKey: ['products'] })
      queryClient.invalidateQueries({ queryKey: ['product'] })
    },
    // 409: someone changed the order meanwhile (the customer cancelled it...).
    // Read it again so the page shows the real status and the right buttons.
    onError: () => queryClient.invalidateQueries({ queryKey: ['admin', 'order', code] }),
  })
}

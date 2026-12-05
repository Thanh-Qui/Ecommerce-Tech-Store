import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from './api.ts'
import type { CreateOrderInput, Order, Paginated } from './types.ts'

// Orders of the logged-in customer (routes /orders of the API, all need a token)

export const ORDERS_PAGE_SIZE = 10

export function useMyOrders(page: number) {
  return useQuery({
    queryKey: ['orders', page],
    queryFn: () => api<Paginated<Order>>('/orders', { params: { page, limit: ORDERS_PAGE_SIZE } }),
    placeholderData: keepPreviousData,
  })
}

export function useMyOrder(code: string) {
  return useQuery({
    queryKey: ['order', code],
    queryFn: () => api<Order>(`/orders/${code}`),
  })
}

// useMutation: for requests that CHANGE data (POST, PATCH, DELETE).
// Nothing runs until we call mutate(input) / mutateAsync(input).
export function useCreateOrder() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (input: CreateOrderInput) => api<Order>('/orders', { method: 'POST', body: input }),
    onSuccess: (order) => {
      // Stock changed: product lists and pages must be read again
      queryClient.invalidateQueries({ queryKey: ['products'] })
      queryClient.invalidateQueries({ queryKey: ['product'] })
      // The history has a new first row
      queryClient.invalidateQueries({ queryKey: ['orders'] })
      // We already have the new order: put it in the cache for the success page
      queryClient.setQueryData(['order', order.code], order)
    },
  })
}

export function useCancelOrder() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (code: string) => api<Order>(`/orders/${code}/cancel`, { method: 'PATCH' }),
    onSuccess: (order) => {
      queryClient.setQueryData(['order', order.code], order)
      queryClient.invalidateQueries({ queryKey: ['orders'] })
      // Cancelling gives the stock back
      queryClient.invalidateQueries({ queryKey: ['products'] })
      queryClient.invalidateQueries({ queryKey: ['product'] })
    },
  })
}

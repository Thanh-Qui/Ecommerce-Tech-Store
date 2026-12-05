import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from './api.ts'
import type { CreateOrderInput, Order } from './types.ts'

// Orders of the logged-in customer (routes /orders of the API, all need a token)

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
      // We already have the new order: put it in the cache for the success page
      queryClient.setQueryData(['order', order.code], order)
    },
  })
}

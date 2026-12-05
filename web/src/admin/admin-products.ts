import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '../lib/api.ts'
import type {
  AdminProduct,
  AdminVariant,
  Paginated,
  ProductImage,
  ProductInput,
  VariantInput,
} from '../lib/types.ts'

// Hooks for /api/v1/admin/products, /admin/variants, /admin/images (admin token needed).
// Every key starts with 'admin': logout removes them all (PRIVATE_QUERY_KEYS in AuthProvider).

export const ADMIN_PAGE_SIZE = 20

export type AdminProductFilters = { q?: string; categoryId?: number; page: number }

export function useAdminProducts(filters: AdminProductFilters) {
  return useQuery({
    queryKey: ['admin', 'products', filters],
    queryFn: () =>
      api<Paginated<AdminProduct>>('/admin/products', { params: { ...filters, limit: ADMIN_PAGE_SIZE } }),
    placeholderData: keepPreviousData,
  })
}

export function useAdminProduct(id: number) {
  return useQuery({
    queryKey: ['admin', 'product', id],
    queryFn: () => api<AdminProduct>(`/admin/products/${id}`),
  })
}

// After any change: the admin lists AND the shop pages may show old data
function useRefreshProducts() {
  const queryClient = useQueryClient()
  return (id?: number) => {
    if (id !== undefined) queryClient.invalidateQueries({ queryKey: ['admin', 'product', id] })
    queryClient.invalidateQueries({ queryKey: ['admin', 'products'] })
    queryClient.invalidateQueries({ queryKey: ['products'] })
    queryClient.invalidateQueries({ queryKey: ['product'] })
  }
}

export function useCreateProduct() {
  const refresh = useRefreshProducts()
  return useMutation({
    mutationFn: (input: ProductInput & { variants: VariantInput[] }) =>
      api<AdminProduct>('/admin/products', { method: 'POST', body: input }),
    onSuccess: () => refresh(),
  })
}

export function useUpdateProduct(id: number) {
  const refresh = useRefreshProducts()
  return useMutation({
    mutationFn: (input: Partial<ProductInput> & { thumbnailUrl?: string }) =>
      api<AdminProduct>(`/admin/products/${id}`, { method: 'PATCH', body: input }),
    onSuccess: () => refresh(id),
  })
}

export function useDeleteProduct() {
  const refresh = useRefreshProducts()
  return useMutation({
    mutationFn: (id: number) => api<void>(`/admin/products/${id}`, { method: 'DELETE' }),
    onSuccess: () => refresh(),
  })
}

export function useAddVariant(productId: number) {
  const refresh = useRefreshProducts()
  return useMutation({
    mutationFn: (input: VariantInput) =>
      api<AdminVariant>(`/admin/products/${productId}/variants`, { method: 'POST', body: input }),
    onSuccess: () => refresh(productId),
  })
}

export function useUpdateVariant(productId: number) {
  const refresh = useRefreshProducts()
  return useMutation({
    mutationFn: ({ id, ...input }: Partial<VariantInput> & { id: number }) =>
      api<AdminVariant>(`/admin/variants/${id}`, { method: 'PATCH', body: input }),
    onSuccess: () => refresh(productId),
  })
}

export function useUploadImage(productId: number) {
  const refresh = useRefreshProducts()
  return useMutation({
    mutationFn: (file: File) => {
      // Same as <form enctype="multipart/form-data"> with <input type="file" name="file">
      const form = new FormData()
      form.append('file', file)
      return api<ProductImage>(`/admin/products/${productId}/images`, { method: 'POST', body: form })
    },
    onSuccess: () => refresh(productId),
  })
}

export function useDeleteImage(productId: number) {
  const refresh = useRefreshProducts()
  return useMutation({
    mutationFn: (imageId: number) => api<void>(`/admin/images/${imageId}`, { method: 'DELETE' }),
    onSuccess: () => refresh(productId),
  })
}

import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { api } from './api.ts'
import type {
  Banner,
  Brand,
  Category,
  ProductDetail,
  ProductListParams,
  ProductListResult,
  ShopSettings,
} from './types.ts'

// Each hook = one API endpoint. The queryKey is the cache key:
// two components asking for the same key share ONE request and ONE cached result.

export function useCategories() {
  return useQuery({
    queryKey: ['categories'],
    queryFn: () => api<Category[]>('/categories'),
    // Categories rarely change: reuse them for 5 minutes without asking again
    staleTime: 5 * 60_000,
    select: (categories) => categories.filter((category) => category.isActive),
  })
}

export function useBrands() {
  return useQuery({
    queryKey: ['brands'],
    queryFn: () => api<Brand[]>('/brands'),
    staleTime: 5 * 60_000,
    select: (brands) => brands.filter((brand) => brand.isActive),
  })
}

export function useProducts(params: ProductListParams) {
  return useQuery({
    // Different filters -> different cache entries
    queryKey: ['products', params],
    queryFn: () => api<ProductListResult>('/products', { params }),
    // Keep showing the previous page while the next one loads (no flicker)
    placeholderData: keepPreviousData,
  })
}

export function useProduct(slug: string) {
  return useQuery({
    queryKey: ['product', slug],
    queryFn: () => api<ProductDetail>(`/products/${slug}`),
  })
}

// Banners on the home page: only the active ones inside their date range
export function useBanners() {
  return useQuery({
    queryKey: ['banners'],
    queryFn: () => api<Banner[]>('/banners'),
    staleTime: 5 * 60_000,
  })
}

// Shop settings (Messenger / Zalo / Facebook links), changed by admins
export function useShopSettings() {
  return useQuery({
    queryKey: ['settings'],
    queryFn: () => api<ShopSettings>('/settings'),
    staleTime: 5 * 60_000,
  })
}

export function useHealth() {
  return useQuery({
    queryKey: ['health'],
    queryFn: () => api<{ status: 'ok' | 'error'; database: 'up' | 'down' }>('/health'),
    retry: false,
  })
}

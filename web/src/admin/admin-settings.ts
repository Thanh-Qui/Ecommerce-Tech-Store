import { useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '../lib/api.ts'
import type { ShopSettings } from '../lib/types.ts'

// PATCH /api/v1/admin/settings (admin token needed). Reading uses the public
// useShopSettings(): the settings are not secret, the chat widget shows them to everyone.
export function useUpdateSettings() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (input: Partial<ShopSettings>) =>
      api<ShopSettings>('/admin/settings', { method: 'PATCH', body: input }),
    // The answer is the new settings: put them in the cache, the widget and footer update at once
    onSuccess: (settings) => queryClient.setQueryData(['settings'], settings),
  })
}

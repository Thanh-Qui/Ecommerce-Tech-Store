import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useEffect, useState, type ReactNode } from 'react'
import { api, setUnauthorizedHandler, TOKEN_KEY } from '../lib/api.ts'
import type { AuthResponse, User } from '../lib/types.ts'
import { AuthContext, type AuthState, type RegisterInput } from './auth-context.ts'

export default function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient()
  // Survives a page reload: the token saved at the last login
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY))

  // Who is logged in? Only asked when there is a token.
  const me = useQuery({
    queryKey: ['me'],
    queryFn: () => api<User>('/auth/me'),
    enabled: token !== null,
    staleTime: Infinity, // the profile does not change by itself
    retry: false,
  })

  function clearSession() {
    localStorage.removeItem(TOKEN_KEY)
    setToken(null)
    queryClient.removeQueries({ queryKey: ['me'] })
  }

  // lib/api.ts calls this when the API answers 401 to a request that carried our token
  useEffect(() => {
    setUnauthorizedHandler(() => {
      setToken(null)
      queryClient.removeQueries({ queryKey: ['me'] })
    })
  }, [queryClient])

  function saveSession(response: AuthResponse) {
    localStorage.setItem(TOKEN_KEY, response.accessToken)
    // We already have the user from the response: put it in the cache, no extra request
    queryClient.setQueryData(['me'], response.user)
    setToken(response.accessToken)
  }

  const value: AuthState = {
    user: token ? (me.data ?? null) : null,
    isLoading: token !== null && me.isPending,
    login: async (email, password) => {
      saveSession(await api<AuthResponse>('/auth/login', { method: 'POST', body: { email, password } }))
    },
    register: async (input: RegisterInput) => {
      saveSession(await api<AuthResponse>('/auth/register', { method: 'POST', body: input }))
    },
    logout: clearSession,
  }

  return <AuthContext value={value}>{children}</AuthContext>
}

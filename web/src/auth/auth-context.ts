import { createContext, useContext } from 'react'
import type { User } from '../lib/types.ts'

export type RegisterInput = {
  email: string
  password: string
  fullName: string
  phone?: string
}

// What any component can read with useAuth()
export type AuthState = {
  user: User | null // null = not logged in
  isLoading: boolean // true while checking a saved token with GET /auth/me
  login: (email: string, password: string) => Promise<void>
  register: (input: RegisterInput) => Promise<void>
  logout: () => void
  // Replace the logged-in user after a profile change (e.g. a new avatar)
  updateUser: (user: User) => void
}

// The "channel" AuthProvider broadcasts on. Kept in its own file (not in
// AuthProvider.tsx) so that file exports only components: fast refresh needs that.
export const AuthContext = createContext<AuthState | null>(null)

export function useAuth(): AuthState {
  const value = useContext(AuthContext)
  if (!value) throw new Error('useAuth() must be used inside <AuthProvider>')
  return value
}

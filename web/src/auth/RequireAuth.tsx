import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Navigate, useLocation } from 'react-router'
import { useAuth } from './auth-context.ts'

// Wrap a page that needs login: <RequireAuth><AccountPage /></RequireAuth>
export default function RequireAuth({ children }: { children: ReactNode }) {
  const { user, isLoading } = useAuth()
  const location = useLocation()
  const { t } = useTranslation()

  // A saved token is being checked: wait instead of bouncing to the login page
  if (isLoading) return <p className="py-16 text-center text-slate-500">{t('Đang tải...')}</p>

  if (!user) {
    // Remember where the user wanted to go, and come back after login
    const redirect = encodeURIComponent(location.pathname + location.search)
    return <Navigate to={`/dang-nhap?redirect=${redirect}`} replace />
  }

  return children
}

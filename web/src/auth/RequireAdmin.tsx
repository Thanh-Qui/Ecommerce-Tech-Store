import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Navigate, useLocation } from 'react-router'
import ForbiddenPage from '../pages/ForbiddenPage.tsx'
import { useAuth } from './auth-context.ts'

// Like RequireAuth, plus: the user must be an admin. A customer sees the 403 page.
// The real protection is still on the API (@Roles('admin') -> 403): this only avoids
// showing pages full of errors.
export default function RequireAdmin({ children }: { children: ReactNode }) {
  const { user, isLoading } = useAuth()
  const location = useLocation()
  const { t } = useTranslation()

  if (isLoading) return <p className="py-16 text-center text-slate-500">{t('Đang tải...')}</p>
  if (!user) {
    const redirect = encodeURIComponent(location.pathname + location.search)
    return <Navigate to={`/dang-nhap?redirect=${redirect}`} replace />
  }
  if (user.role !== 'admin') return <ForbiddenPage />
  return children
}

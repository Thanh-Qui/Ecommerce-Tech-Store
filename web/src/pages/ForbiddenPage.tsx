import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'

// Logged in, but not allowed (e.g. a customer opening /admin)
export default function ForbiddenPage() {
  const { t } = useTranslation()
  return (
    <section className="py-16 text-center">
      <p className="text-6xl font-extrabold text-brand-400">403</p>
      <h1 className="mt-4 text-xl font-bold">{t('Bạn không có quyền vào trang này')}</h1>
      <p className="mt-2 text-slate-500">{t('Trang quản trị chỉ dành cho tài khoản quản trị viên.')}</p>
      <Link to="/" className="mt-6 inline-block text-brand-600 underline">
        {t('Về trang chủ')}
      </Link>
    </section>
  )
}

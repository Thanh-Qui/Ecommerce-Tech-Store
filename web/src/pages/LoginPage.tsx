import { useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router'
import { useAuth } from '../auth/auth-context.ts'
import FormErrors from '../components/FormErrors.tsx'
import { ApiError } from '../lib/api.ts'
import { safeRedirect } from '../lib/redirect.ts'

const INPUT = 'mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-brand-600'

export default function LoginPage() {
  const { t } = useTranslation()
  const { user, login } = useAuth()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const redirect = safeRedirect(searchParams.get('redirect'))

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState<string[]>([])
  const [submitting, setSubmitting] = useState(false)

  // Already logged in (e.g. pressed Back after logging in): nothing to do here
  if (user) return <Navigate to={redirect} replace />

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setErrors([])
    setSubmitting(true)
    try {
      await login(email, password)
      navigate(redirect, { replace: true })
    } catch (error) {
      setErrors(error instanceof ApiError ? error.messages : [t('Có lỗi xảy ra, vui lòng thử lại')])
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section className="mx-auto max-w-sm rounded-2xl bg-white p-6 shadow-sm">
      <h1 className="text-xl font-bold">{t('Đăng nhập')}</h1>
      {/* noValidate: let the API validate, so we see its messages while learning */}
      <form onSubmit={handleSubmit} noValidate className="mt-4 space-y-4">
        <FormErrors messages={errors} />
        <label className="block text-sm">
          Email
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className={INPUT} autoComplete="email" />
        </label>
        <label className="block text-sm">
          {t('Mật khẩu')}
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={INPUT}
            autoComplete="current-password"
          />
        </label>
        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-lg bg-brand-600 py-2 font-semibold hover:bg-brand-700 disabled:opacity-50 text-white"
        >
          {submitting ? t('Đang đăng nhập...') : t('Đăng nhập')}
        </button>
      </form>
      <p className="mt-4 text-center text-sm text-slate-500">
        {t('Chưa có tài khoản?')}{' '}
        <Link to={`/dang-ky?redirect=${encodeURIComponent(redirect)}`} className="text-brand-600 underline">
          {t('Đăng ký')}
        </Link>
      </p>
    </section>
  )
}

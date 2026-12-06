import { useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router'
import { useAuth } from '../auth/auth-context.ts'
import FormErrors from '../components/FormErrors.tsx'
import { ApiError } from '../lib/api.ts'
import { safeRedirect } from '../lib/redirect.ts'

const INPUT = 'mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-brand-600'

export default function RegisterPage() {
  const { t } = useTranslation()
  const { user, register } = useAuth()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const redirect = safeRedirect(searchParams.get('redirect'))

  // One state object for the whole form; update(field) returns an onChange handler
  const [form, setForm] = useState({ fullName: '', email: '', phone: '', password: '', confirm: '' })
  const [errors, setErrors] = useState<string[]>([])
  const [submitting, setSubmitting] = useState(false)
  const update = (field: keyof typeof form) => (event: { target: { value: string } }) =>
    setForm({ ...form, [field]: event.target.value })

  if (user) return <Navigate to={redirect} replace />

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    // The API does not know about "confirm": that check belongs to the form
    if (form.password !== form.confirm) {
      setErrors([t('Mật khẩu nhập lại không khớp')])
      return
    }
    setErrors([])
    setSubmitting(true)
    try {
      await register({
        fullName: form.fullName,
        email: form.email,
        password: form.password,
        // Optional: send nothing rather than "" (the API would reject an empty phone)
        phone: form.phone.trim() || undefined,
      })
      navigate(redirect, { replace: true })
    } catch (error) {
      setErrors(error instanceof ApiError ? error.messages : [t('Có lỗi xảy ra, vui lòng thử lại')])
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section className="mx-auto max-w-sm rounded-2xl bg-white p-6 shadow-sm">
      <h1 className="text-xl font-bold">{t('Đăng ký tài khoản')}</h1>
      <form onSubmit={handleSubmit} noValidate className="mt-4 space-y-4">
        <FormErrors messages={errors} />
        <label className="block text-sm">
          {t('Họ tên')}
          <input value={form.fullName} onChange={update('fullName')} className={INPUT} autoComplete="name" />
        </label>
        <label className="block text-sm">
          Email
          <input type="email" value={form.email} onChange={update('email')} className={INPUT} autoComplete="email" />
        </label>
        <label className="block text-sm">
          {t('Số điện thoại (không bắt buộc)')}
          <input type="tel" value={form.phone} onChange={update('phone')} className={INPUT} autoComplete="tel" />
        </label>
        <label className="block text-sm">
          {t('Mật khẩu (ít nhất 8 ký tự, có chữ và số)')}
          <input
            type="password"
            value={form.password}
            onChange={update('password')}
            className={INPUT}
            autoComplete="new-password"
          />
        </label>
        <label className="block text-sm">
          {t('Nhập lại mật khẩu')}
          <input
            type="password"
            value={form.confirm}
            onChange={update('confirm')}
            className={INPUT}
            autoComplete="new-password"
          />
        </label>
        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-lg bg-brand-600 py-2 font-semibold hover:bg-brand-700 disabled:opacity-50 text-white"
        >
          {submitting ? t('Đang tạo tài khoản...') : t('Đăng ký')}
        </button>
      </form>
      <p className="mt-4 text-center text-sm text-slate-500">
        {t('Đã có tài khoản?')}{' '}
        <Link to={`/dang-nhap?redirect=${encodeURIComponent(redirect)}`} className="text-brand-600 underline">
          {t('Đăng nhập')}
        </Link>
      </p>
    </section>
  )
}

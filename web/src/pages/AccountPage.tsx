import { Link } from 'react-router'
import { useAuth } from '../auth/auth-context.ts'

// Protected page: App.tsx wraps it in <RequireAuth>, so user is never null here
export default function AccountPage() {
  const { user, logout } = useAuth()
  if (!user) return null

  const rows = [
    ['Họ tên', user.fullName],
    ['Email', user.email],
    ['Số điện thoại', user.phone ?? 'Chưa cập nhật'],
    ['Vai trò', user.role === 'admin' ? 'Quản trị viên' : 'Khách hàng'],
    ['Ngày tạo', new Date(user.createdAt).toLocaleDateString('vi-VN')],
  ]

  return (
    <section className="mx-auto max-w-lg rounded-2xl bg-white p-6 shadow-sm">
      <h1 className="text-xl font-bold">Tài khoản của tôi</h1>
      <dl className="mt-4 divide-y divide-slate-100 text-sm">
        {rows.map(([label, value]) => (
          <div key={label} className="flex justify-between py-2">
            <dt className="text-slate-500">{label}</dt>
            <dd className="font-medium">{value}</dd>
          </div>
        ))}
      </dl>
      <Link
        to="/tai-khoan/don-hang"
        className="mt-6 block rounded-lg bg-brand-600 px-4 py-2 text-center font-medium hover:bg-brand-700 text-white"
      >
        Đơn hàng của tôi
      </Link>
      <button type="button" onClick={logout} className="mt-6 text-sm text-red-600 underline">
        Đăng xuất
      </button>
    </section>
  )
}

import { Link, NavLink, Outlet } from 'react-router'
import { useAuth } from '../auth/auth-context.ts'

// Side menu of the admin area. NavLink adds the "active" style to the current page.
const NAV = [
  { to: '/admin', label: 'Tổng quan' },
  { to: '/admin/san-pham', label: 'Sản phẩm' },
  { to: '/admin/don-hang', label: 'Đơn hàng' },
]

export default function AdminLayout() {
  const { user, logout } = useAuth()

  return (
    <div className="flex min-h-screen flex-col bg-slate-100 text-slate-800">
      <header className="bg-slate-900 text-white">
        <div className="flex items-center justify-between gap-4 px-4 py-3">
          <Link to="/admin" className="text-lg font-bold">
            TechStore <span className="text-amber-400">Admin</span>
          </Link>
          <div className="flex items-center gap-4 text-sm">
            <Link to="/" className="hover:underline">
              Về cửa hàng
            </Link>
            <span className="text-slate-400">{user?.fullName}</span>
            <button type="button" onClick={logout} className="hover:underline">
              Đăng xuất
            </button>
          </div>
        </div>
      </header>

      <div className="flex flex-1 flex-col md:flex-row">
        <nav className="flex gap-1 bg-white p-2 md:w-52 md:flex-col md:p-4">
          {NAV.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/admin'}
              className={({ isActive }) =>
                `rounded-lg px-3 py-2 text-sm ${isActive ? 'bg-amber-100 font-semibold text-amber-900' : 'hover:bg-slate-100'}`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
        <main className="flex-1 p-4 md:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

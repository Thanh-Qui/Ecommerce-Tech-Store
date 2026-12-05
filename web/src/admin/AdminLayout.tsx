import { Link, NavLink, Outlet } from 'react-router'
import { useAuth } from '../auth/auth-context.ts'
import {
  BoltIcon,
  BoxIcon,
  ChartIcon,
  LogoutIcon,
  ReceiptIcon,
  StoreIcon,
} from '../components/Icons.tsx'

// Side menu of the admin area. NavLink adds the "active" style to the current page.
const NAV = [
  { to: '/admin', label: 'Tổng quan', icon: ChartIcon },
  { to: '/admin/san-pham', label: 'Sản phẩm', icon: BoxIcon },
  { to: '/admin/don-hang', label: 'Đơn hàng', icon: ReceiptIcon },
]

export default function AdminLayout() {
  const { user, logout } = useAuth()

  return (
    <div className="flex min-h-screen flex-col bg-slate-100 text-slate-800">
      <header className="sticky top-0 z-30 bg-slate-900 text-white shadow">
        <div className="flex items-center justify-between gap-4 px-4 py-3">
          <Link to="/admin" className="flex items-center gap-2 text-lg font-bold">
            <span className="grid size-8 place-items-center rounded-lg bg-amber-400 text-slate-900">
              <BoltIcon className="size-4" fill="currentColor" />
            </span>
            TechStore <span className="text-amber-400">Admin</span>
          </Link>
          <div className="flex items-center gap-1 text-sm">
            <Link
              to="/"
              className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-slate-300 hover:bg-slate-800 hover:text-white"
            >
              <StoreIcon className="size-4" />
              <span className="hidden sm:inline">Về cửa hàng</span>
            </Link>
            <span className="hidden items-center gap-2 px-2 text-slate-300 md:flex">
              <span className="grid size-7 place-items-center rounded-full bg-slate-700 text-xs font-semibold text-amber-300">
                {user?.fullName.charAt(0).toUpperCase()}
              </span>
              {user?.fullName}
            </span>
            <button
              type="button"
              onClick={logout}
              title="Đăng xuất"
              className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-slate-300 hover:bg-slate-800 hover:text-white"
            >
              <LogoutIcon className="size-4" />
              <span className="hidden sm:inline">Đăng xuất</span>
            </button>
          </div>
        </div>
      </header>

      <div className="flex flex-1 flex-col md:flex-row">
        <nav className="flex gap-1 overflow-x-auto border-b border-slate-200 bg-white p-2 md:sticky md:top-14 md:h-[calc(100vh-3.5rem)] md:w-56 md:flex-col md:border-b-0 md:border-r md:p-4">
          <p className="mb-2 hidden px-3 text-xs font-semibold uppercase tracking-wider text-slate-400 md:block">
            Quản lý
          </p>
          {NAV.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/admin'}
              className={({ isActive }) =>
                `flex items-center gap-2.5 whitespace-nowrap rounded-lg px-3 py-2 text-sm transition ${
                  isActive
                    ? 'bg-amber-100 font-semibold text-amber-900'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`
              }
            >
              <Icon className="size-[18px]" />
              {label}
            </NavLink>
          ))}
        </nav>
        <main className="min-w-0 flex-1 p-4 md:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

import { useState, type FormEvent } from 'react'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router'
import { useAuth } from '../auth/auth-context.ts'
import { useCart } from '../cart/cart-context.ts'
import { useCategories } from '../lib/queries.ts'
import { BoltIcon, CartIcon, LogoutIcon, SearchIcon, UserIcon } from './Icons.tsx'

export default function Header() {
  const { user, logout } = useAuth()
  const { totalQuantity } = useCart()
  // Cached by TanStack Query: other components asking for categories reuse this result
  const { data: categories = [] } = useCategories()
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const location = useLocation()
  const [keyword, setKeyword] = useState(searchParams.get('q') ?? '')

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault() // stop the browser from reloading the whole page
    const q = keyword.trim()
    navigate(q ? `/san-pham?q=${encodeURIComponent(q)}` : '/san-pham')
  }

  // Highlight the menu item that matches the current list filter
  const onListPage = location.pathname === '/san-pham'
  const activeCategory = onListPage ? searchParams.get('category') : undefined

  const navItem = (active: boolean) =>
    `whitespace-nowrap rounded-full px-3 py-1.5 transition ${
      active ? 'bg-slate-900 font-semibold text-white' : 'hover:bg-amber-200'
    }`

  return (
    // sticky: the header stays visible while scrolling long product lists
    <header className="sticky top-0 z-30 bg-amber-400 shadow-sm">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-4 gap-y-3 px-4 py-3">
        <Link to="/" className="flex items-center gap-2 text-slate-900">
          <span className="grid size-9 place-items-center rounded-xl bg-slate-900 text-amber-400">
            <BoltIcon className="size-5" fill="currentColor" />
          </span>
          <span className="text-xl font-extrabold tracking-tight sm:text-2xl">TechStore</span>
        </Link>

        <form onSubmit={handleSearch} className="relative order-last w-full sm:order-none sm:flex-1">
          <SearchIcon className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={keyword}
            onChange={(event) => setKeyword(event.target.value)}
            placeholder="Bạn tìm gì hôm nay? Ví dụ: iPhone, laptop gaming..."
            aria-label="Tìm sản phẩm"
            className="w-full rounded-full bg-white py-2.5 pl-10 pr-4 text-sm shadow-inner outline-none ring-slate-900/20 transition focus:ring-4"
          />
        </form>

        <div className="ml-auto flex items-center gap-1 text-sm font-medium text-slate-900">
          {user ? (
            <>
              {user.role === 'admin' && (
                <Link
                  to="/admin"
                  className="rounded-full bg-slate-900 px-3 py-1.5 text-xs font-semibold text-amber-300 hover:bg-slate-800"
                >
                  Quản trị
                </Link>
              )}
              <Link
                to="/tai-khoan"
                title="Tài khoản của tôi"
                className="flex items-center gap-1.5 rounded-full px-3 py-1.5 hover:bg-amber-300"
              >
                <UserIcon />
                <span className="hidden max-w-36 truncate md:inline">{user.fullName}</span>
              </Link>
              <button
                type="button"
                onClick={logout}
                title="Đăng xuất"
                className="rounded-full p-2 hover:bg-amber-300"
              >
                <LogoutIcon />
                <span className="sr-only">Đăng xuất</span>
              </button>
            </>
          ) : (
            <Link
              to="/dang-nhap"
              className="flex items-center gap-1.5 rounded-full px-3 py-1.5 hover:bg-amber-300"
            >
              <UserIcon />
              <span>Đăng nhập</span>
            </Link>
          )}
          <Link
            to="/gio-hang"
            className="relative flex items-center gap-1.5 rounded-full px-3 py-1.5 hover:bg-amber-300"
          >
            <CartIcon />
            <span className="hidden sm:inline">Giỏ hàng</span>
            {totalQuantity > 0 && (
              <span
                aria-label={`${totalQuantity} sản phẩm trong giỏ`}
                className="absolute -top-0.5 left-6 grid min-w-5 place-items-center rounded-full bg-red-600 px-1 text-[11px] font-bold leading-5 text-white ring-2 ring-amber-400"
              >
                {totalQuantity}
              </span>
            )}
          </Link>
        </div>
      </div>

      <nav className="border-t border-amber-500/30 bg-amber-300">
        <div className="mx-auto flex max-w-6xl gap-1 overflow-x-auto px-4 py-1.5 text-sm text-slate-800">
          <Link to="/san-pham" className={navItem(activeCategory === null)}>
            Tất cả
          </Link>
          {categories.map((category) => (
            <Link
              key={category.id}
              to={`/san-pham?category=${category.slug}`}
              className={navItem(activeCategory === category.slug)}
            >
              {category.name}
            </Link>
          ))}
        </div>
      </nav>
    </header>
  )
}

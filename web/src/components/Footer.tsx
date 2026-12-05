import { Link } from 'react-router'
import { useCategories, useHealth } from '../lib/queries.ts'
import { BoltIcon, MailIcon, PhoneIcon } from './Icons.tsx'

// The Part 1 status check lives on as a small line in the footer
export default function Footer() {
  // isPending: still loading; isError: request failed (API down -> 503 or no answer)
  const { data, isPending, isError } = useHealth()
  const dbUp = isPending ? null : !isError && data.database === 'up'
  const { data: categories = [] } = useCategories()

  return (
    <footer className="mt-12 bg-slate-900 text-slate-300">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:grid-cols-2 lg:grid-cols-4">
        <div className="lg:col-span-2">
          <Link to="/" className="flex items-center gap-2 text-white">
            <span className="grid size-8 place-items-center rounded-lg bg-amber-400 text-slate-900">
              <BoltIcon className="size-4" fill="currentColor" />
            </span>
            <span className="text-lg font-extrabold">TechStore</span>
          </Link>
          <p className="mt-3 max-w-sm text-sm leading-relaxed text-slate-400">
            Điện thoại, laptop, máy tính bảng và phụ kiện chính hãng. Giá tốt, giao nhanh, đổi trả
            trong 30 ngày.
          </p>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-white">Danh mục</h3>
          <ul className="mt-3 space-y-2 text-sm">
            {categories.map((category) => (
              <li key={category.id}>
                <Link to={`/san-pham?category=${category.slug}`} className="hover:text-amber-400">
                  {category.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-white">Hỗ trợ khách hàng</h3>
          <ul className="mt-3 space-y-2 text-sm">
            <li className="flex items-center gap-2">
              <PhoneIcon className="size-4 text-amber-400" /> 1800 1234 (miễn phí)
            </li>
            <li className="flex items-center gap-2">
              <MailIcon className="size-4 text-amber-400" /> hotro@techstore.local
            </li>
            <li>
              <Link to="/tai-khoan/don-hang" className="hover:text-amber-400">
                Tra cứu đơn hàng
              </Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-slate-800">
        <div className="mx-auto flex max-w-6xl flex-wrap justify-between gap-2 px-4 py-4 text-xs text-slate-500">
          <p>© TechStore - dự án học NestJS + SQL Server + React</p>
          <p className="flex items-center gap-1.5">
            <span
              className={`size-2 rounded-full ${
                dbUp === null ? 'bg-slate-500' : dbUp ? 'bg-emerald-400' : 'bg-red-500'
              }`}
            />
            SQL Server:{' '}
            {dbUp === null && 'đang kiểm tra...'}
            {dbUp === true && <span className="text-emerald-400">đã kết nối</span>}
            {dbUp === false && <span className="text-red-400">không kết nối được</span>}
          </p>
        </div>
      </div>
    </footer>
  )
}

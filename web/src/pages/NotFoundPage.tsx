import { Link } from 'react-router'

export default function NotFoundPage() {
  return (
    <section className="py-16 text-center">
      <p className="text-6xl font-extrabold text-brand-400">404</p>
      <h1 className="mt-4 text-xl font-bold">Không tìm thấy trang</h1>
      <p className="mt-2 text-slate-500">Đường dẫn không đúng hoặc trang đã bị xoá.</p>
      <Link to="/" className="mt-6 inline-block text-brand-600 underline">
        Về trang chủ
      </Link>
    </section>
  )
}

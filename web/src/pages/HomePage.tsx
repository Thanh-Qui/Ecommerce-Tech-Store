import { Link } from 'react-router'

// Placeholder: the "Trang chủ" task fills this page with real products
export default function HomePage() {
  return (
    <section className="rounded-2xl bg-white p-8 shadow-sm">
      <h1 className="text-2xl font-bold">Điện thoại, laptop chính hãng</h1>
      <p className="mt-2 text-slate-500">Sản phẩm nổi bật sẽ xuất hiện ở đây.</p>
      <Link
        to="/san-pham"
        className="mt-4 inline-block rounded-lg bg-amber-400 px-4 py-2 font-medium hover:bg-amber-500"
      >
        Xem tất cả sản phẩm
      </Link>
    </section>
  )
}

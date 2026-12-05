import { Link } from 'react-router'
import { useCart } from '../cart/cart-context.ts'
import { formatPrice } from '../lib/format.ts'

// Placeholder behind <RequireAuth>: Part 11 builds the real checkout (address, payment, POST /orders)
export default function CheckoutPage() {
  const { totalQuantity, subtotal } = useCart()

  return (
    <section className="mx-auto max-w-lg rounded-2xl bg-white p-6 text-center shadow-sm">
      <h1 className="text-xl font-bold">Thanh toán</h1>
      <p className="mt-2 text-slate-500">
        {totalQuantity} sản phẩm, tạm tính {formatPrice(subtotal)}.
      </p>
      <p className="mt-2 text-sm text-slate-500">Trang này sẽ được hoàn thiện ở Phần 11 (đặt hàng).</p>
      <Link to="/gio-hang" className="mt-4 inline-block text-amber-700 underline">
        Quay lại giỏ hàng
      </Link>
    </section>
  )
}

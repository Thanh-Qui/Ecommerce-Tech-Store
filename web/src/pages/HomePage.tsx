import { Link } from 'react-router'
import ErrorBox from '../components/ErrorBox.tsx'
import ProductGrid from '../components/ProductGrid.tsx'
import { useCategories, useProducts } from '../lib/queries.ts'
import type { Category } from '../lib/types.ts'
import { ReturnIcon, ShieldIcon, TruckIcon } from '../components/Icons.tsx'
import { formatPrice } from '../lib/format.ts'
import { FREE_SHIPPING_FROM } from '../lib/shipping.ts'

// The three promises shown under the banner (the shipping text follows the real rule)
const PROMISES = [
  { icon: ShieldIcon, title: 'Chính hãng 100%', text: 'Bảo hành theo nhà sản xuất' },
  {
    icon: TruckIcon,
    title: 'Giao hàng nhanh',
    text: `Miễn phí cho đơn từ ${formatPrice(FREE_SHIPPING_FROM)}`,
  },
  { icon: ReturnIcon, title: 'Đổi trả 30 ngày', text: 'Lỗi là đổi, không phiền hà' },
]

export default function HomePage() {
  const featured = useProducts({ featured: true, limit: 8 })
  const categories = useCategories()

  return (
    <div className="space-y-10">
      <section className="relative overflow-hidden rounded-3xl bg-slate-900 px-6 py-10 text-white sm:px-10 sm:py-14">
        {/* Soft colored glows behind the text (decoration only) */}
        <div className="pointer-events-none absolute -right-20 -top-24 size-80 rounded-full bg-amber-400/30 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 left-1/3 size-80 rounded-full bg-amber-500/20 blur-3xl" />
        <div className="relative max-w-xl">
          <span className="inline-block rounded-full bg-amber-400/15 px-3 py-1 text-xs font-semibold text-amber-300 ring-1 ring-amber-400/30">
            Hàng mới về mỗi tuần
          </span>
          <h1 className="mt-4 text-3xl font-extrabold leading-tight sm:text-4xl">
            Điện thoại, laptop <span className="text-amber-400">chính hãng</span>
          </h1>
          <p className="mt-3 text-slate-300">Giá tốt, giao nhanh, đổi trả trong 30 ngày.</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              to="/san-pham"
              className="rounded-full bg-amber-400 px-5 py-2.5 text-sm font-semibold text-slate-900 transition hover:bg-amber-300"
            >
              Mua sắm ngay
            </Link>
            <Link
              to="/san-pham?sort=price_asc"
              className="rounded-full px-5 py-2.5 text-sm font-semibold text-white ring-1 ring-white/30 transition hover:bg-white/10"
            >
              Xem giá tốt nhất
            </Link>
          </div>
        </div>
      </section>

      <section className="grid gap-3 sm:grid-cols-3">
        {PROMISES.map(({ icon: Icon, title, text }) => (
          <div key={title} className="flex items-center gap-3 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-100">
            <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-amber-100 text-amber-700">
              <Icon className="size-6" />
            </span>
            <div>
              <p className="text-sm font-semibold text-slate-900">{title}</p>
              <p className="text-xs text-slate-500">{text}</p>
            </div>
          </div>
        ))}
      </section>

      <section>
        <h2 className="mb-4 text-xl font-bold">Sản phẩm nổi bật</h2>
        {featured.isError ? (
          <ErrorBox error={featured.error} onRetry={() => featured.refetch()} />
        ) : (
          <ProductGrid products={featured.data?.items} isPending={featured.isPending} skeletonCount={8} />
        )}
      </section>

      {/* One block per category; each block runs its own query */}
      {categories.data?.map((category) => (
        <CategorySection key={category.id} category={category} />
      ))}
    </div>
  )
}

// A separate component because hooks (useProducts) cannot be called inside a loop
function CategorySection({ category }: { category: Category }) {
  const { data, isPending, isError, error, refetch } = useProducts({
    category: category.slug,
    limit: 4,
  })

  return (
    <section>
      <div className="mb-4 flex items-baseline justify-between">
        <h2 className="text-xl font-bold">{category.name}</h2>
        <Link to={`/san-pham?category=${category.slug}`} className="text-sm text-amber-700 hover:underline">
          Xem tất cả{data ? ` ${data.total} sản phẩm` : ''}
        </Link>
      </div>
      {isError ? (
        <ErrorBox error={error} onRetry={() => refetch()} />
      ) : (
        <ProductGrid products={data?.items} isPending={isPending} />
      )}
    </section>
  )
}

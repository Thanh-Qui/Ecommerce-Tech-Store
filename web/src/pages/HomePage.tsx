import { Link } from 'react-router'
import ErrorBox from '../components/ErrorBox.tsx'
import HomeBanner from '../components/HomeBanner.tsx'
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
    <div className="space-y-8">
      <HomeBanner categories={categories.data ?? []} slides={featured.data?.items.slice(0, 4) ?? []} />

      <section className="grid gap-3 sm:grid-cols-3">
        {PROMISES.map(({ icon: Icon, title, text }) => (
          <div key={title} className="flex items-center gap-3 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-100">
            <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-600">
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
        <Link to={`/san-pham?category=${category.slug}`} className="text-sm text-brand-600 hover:underline">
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

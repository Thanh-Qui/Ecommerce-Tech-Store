import { Link } from 'react-router'
import ErrorBox from '../components/ErrorBox.tsx'
import ProductGrid from '../components/ProductGrid.tsx'
import { useCategories, useProducts } from '../lib/queries.ts'
import type { Category } from '../lib/types.ts'

export default function HomePage() {
  const featured = useProducts({ featured: true, limit: 8 })
  const categories = useCategories()

  return (
    <div className="space-y-10">
      <section className="rounded-2xl bg-gradient-to-r from-amber-300 to-amber-400 p-8">
        <h1 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">
          Điện thoại, laptop chính hãng
        </h1>
        <p className="mt-2 text-slate-800">Giá tốt, giao nhanh, đổi trả trong 30 ngày.</p>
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

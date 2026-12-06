import { useTranslation } from 'react-i18next'
import type { ProductListItem } from '../lib/types.ts'
import ProductCard from './ProductCard.tsx'

type Props = {
  products: ProductListItem[] | undefined
  isPending: boolean
  // How many grey placeholder cards to show while loading
  skeletonCount?: number
}

const GRID = 'grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4'

export default function ProductGrid({ products, isPending, skeletonCount = 4 }: Props) {
  const { t } = useTranslation()
  if (isPending) {
    return (
      <div className={GRID} aria-busy="true">
        {Array.from({ length: skeletonCount }, (_, index) => (
          <div key={index} className="h-72 animate-pulse rounded-xl bg-slate-200" />
        ))}
      </div>
    )
  }

  if (!products || products.length === 0) {
    return <p className="rounded-xl bg-white p-6 text-center text-slate-500">{t('Chưa có sản phẩm phù hợp.')}</p>
  }

  return (
    <div className={GRID}>
      {products.map((product) => (
        // key: React uses it to know which card is which when the list changes
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  )
}

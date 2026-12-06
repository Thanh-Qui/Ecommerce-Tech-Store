import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { formatPrice } from '../lib/format.ts'
import type { ProductListItem } from '../lib/types.ts'

type Props = { product: ProductListItem }

export default function ProductCard({ product }: Props) {
  const { t } = useTranslation()
  const onSale = product.listPrice > product.fromPrice
  // Rounded discount, e.g. 5% for 37.990.000 -> 35.990.000
  const discount = onSale
    ? Math.round((1 - product.fromPrice / product.listPrice) * 100)
    : 0

  return (
    <Link
      to={`/san-pham/${product.slug}`}
      className="group flex flex-col rounded-2xl bg-white p-3 shadow-sm ring-1 ring-slate-100 transition duration-200 hover:-translate-y-1 hover:shadow-lg hover:ring-brand-600"
    >
      <div className="relative aspect-square overflow-hidden rounded-xl bg-slate-50">
        {product.thumbnailUrl && (
          <img
            src={product.thumbnailUrl}
            alt={product.name}
            loading="lazy"
            className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
          />
        )}
        {discount > 0 && (
          <span className="absolute left-2 top-2 rounded-full bg-red-600 px-2 py-0.5 text-xs font-semibold text-white shadow">
            {t('Giảm {{n}}%', { n: discount })}
          </span>
        )}
        {!product.inStock && (
          <span className="absolute inset-x-0 bottom-0 bg-slate-800/80 py-1 text-center text-xs font-medium text-white">
            {t('Hết hàng')}
          </span>
        )}
      </div>

      <p className="mt-3 text-xs uppercase tracking-wide text-slate-400">{product.brand.name}</p>
      {/* min-h keeps prices aligned when one name takes 1 line and another 2 */}
      <h3 className="mt-1 line-clamp-2 min-h-10 text-sm font-medium text-slate-800 group-hover:text-brand-600">
        {product.name}
      </h3>

      <div className="mt-auto pt-2">
        <p className="font-bold text-red-600">{formatPrice(product.fromPrice)}</p>
        {onSale && (
          <p className="text-xs text-slate-400 line-through">{formatPrice(product.listPrice)}</p>
        )}
      </div>
    </Link>
  )
}

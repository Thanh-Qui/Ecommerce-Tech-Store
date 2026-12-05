import { Link } from 'react-router'
import { formatPrice } from '../lib/format.ts'
import type { ProductListItem } from '../lib/types.ts'

type Props = { product: ProductListItem }

export default function ProductCard({ product }: Props) {
  const onSale = product.listPrice > product.fromPrice
  // Rounded discount, e.g. 5% for 37.990.000 -> 35.990.000
  const discount = onSale
    ? Math.round((1 - product.fromPrice / product.listPrice) * 100)
    : 0

  return (
    <Link
      to={`/san-pham/${product.slug}`}
      className="group flex flex-col rounded-xl bg-white p-3 shadow-sm transition hover:shadow-md"
    >
      <div className="relative aspect-square overflow-hidden rounded-lg bg-slate-100">
        {product.thumbnailUrl && (
          <img
            src={product.thumbnailUrl}
            alt={product.name}
            loading="lazy"
            className="h-full w-full object-cover transition group-hover:scale-105"
          />
        )}
        {discount > 0 && (
          <span className="absolute left-2 top-2 rounded bg-red-600 px-1.5 py-0.5 text-xs font-semibold text-white">
            -{discount}%
          </span>
        )}
        {!product.inStock && (
          <span className="absolute inset-x-0 bottom-0 bg-slate-800/80 py-1 text-center text-xs font-medium text-white">
            Hết hàng
          </span>
        )}
      </div>

      <p className="mt-3 text-xs uppercase tracking-wide text-slate-400">{product.brand.name}</p>
      <h3 className="mt-1 line-clamp-2 text-sm font-medium text-slate-800">{product.name}</h3>

      <div className="mt-auto pt-2">
        <p className="font-bold text-red-600">{formatPrice(product.fromPrice)}</p>
        {onSale && (
          <p className="text-xs text-slate-400 line-through">{formatPrice(product.listPrice)}</p>
        )}
      </div>
    </Link>
  )
}

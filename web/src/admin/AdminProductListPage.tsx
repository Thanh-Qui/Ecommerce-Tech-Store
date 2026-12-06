import { type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useSearchParams } from 'react-router'
import ErrorBox from '../components/ErrorBox.tsx'
import Pagination from '../components/Pagination.tsx'
import { formatPrice } from '../lib/format.ts'
import { useCategories } from '../lib/queries.ts'
import { ADMIN_PAGE_SIZE, useAdminProducts } from './admin-products.ts'
import { ADMIN_INPUT } from './product-form.ts'

// /admin/san-pham?q=&categoryId=&page=
export default function AdminProductListPage() {
  const { t } = useTranslation()
  const [searchParams, setSearchParams] = useSearchParams()
  const q = searchParams.get('q') ?? ''
  const categoryId = Number(searchParams.get('categoryId')) || undefined
  const page = Math.max(1, Number(searchParams.get('page')) || 1)

  const { data, isPending, isError, error, refetch, isPlaceholderData } = useAdminProducts({
    q: q || undefined,
    categoryId,
    page,
  })
  const { data: categories = [] } = useCategories()

  function update(changes: Record<string, string>) {
    const next = new URLSearchParams(searchParams)
    for (const [key, value] of Object.entries(changes)) {
      if (value) next.set(key, value)
      else next.delete(key)
    }
    if (!('page' in changes)) next.delete('page')
    setSearchParams(next)
  }

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    update({ q: String(new FormData(event.currentTarget).get('q') ?? '').trim() })
  }

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-bold">
          {t('Sản phẩm', { context: 'list' })} {data && <span className="text-slate-400">({data.total})</span>}
        </h1>
        <Link to="/admin/san-pham/moi" className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium hover:bg-brand-700 text-white">
          + {t('Thêm sản phẩm')}
        </Link>
      </div>

      <div className="flex flex-wrap gap-3">
        {/* key: when q changes from outside (Back button), React re-creates the input with the new default */}
        <form key={q} onSubmit={handleSearch} className="flex-1">
          <input name="q" defaultValue={q} placeholder={t('Tìm theo tên hoặc slug...')} className={ADMIN_INPUT} />
        </form>
        <select
          aria-label={t('Lọc danh mục')}
          value={categoryId ?? ''}
          onChange={(e) => update({ categoryId: e.target.value })}
          className={`${ADMIN_INPUT} sm:w-56`}
        >
          <option value="">{t('Tất cả danh mục')}</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {t(c.name)}
            </option>
          ))}
        </select>
      </div>

      {isError && <ErrorBox error={error} onRetry={() => refetch()} />}
      {isPending && <div className="h-64 animate-pulse rounded-xl bg-slate-200" />}

      {data && (
        <div className={`overflow-x-auto rounded-xl bg-white shadow-sm ${isPlaceholderData ? 'opacity-50' : ''}`}>
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-left text-slate-500">
              <tr>
                <th className="p-3">{t('Sản phẩm')}</th>
                <th className="p-3">{t('Danh mục')}</th>
                <th className="p-3">{t('Hãng')}</th>
                <th className="p-3 text-right">{t('Giá từ')}</th>
                <th className="p-3 text-right">{t('Tồn kho')}</th>
              </tr>
            </thead>
            <tbody>
              {data.items.map((product) => {
                const prices = product.variants.map((v) => v.salePrice ?? v.price)
                const stock = product.variants.reduce((sum, v) => sum + v.stock, 0)
                return (
                  <tr key={product.id} className="border-t border-slate-100">
                    <td className="p-3">
                      <Link to={`/admin/san-pham/${product.id}`} className="flex items-center gap-3 hover:underline">
                        <img src={product.thumbnailUrl ?? ''} alt="" className="h-10 w-10 rounded bg-slate-100 object-cover" />
                        <span>
                          {product.name}
                          {!product.isActive && (
                            <span className="ml-2 rounded bg-slate-200 px-1.5 py-0.5 text-xs text-slate-600">{t('Đang ẩn')}</span>
                          )}
                          {product.isFeatured && (
                            <span className="ml-2 rounded bg-brand-50 px-1.5 py-0.5 text-xs text-brand-700">{t('Nổi bật')}</span>
                          )}
                        </span>
                      </Link>
                    </td>
                    <td className="p-3">{t(product.category.name)}</td>
                    <td className="p-3">{product.brand.name}</td>
                    <td className="p-3 text-right">{prices.length ? formatPrice(Math.min(...prices)) : '-'}</td>
                    <td className={`p-3 text-right ${stock === 0 ? 'font-semibold text-red-600' : ''}`}>{stock}</td>
                  </tr>
                )
              })}
              {data.items.length === 0 && (
                <tr>
                  <td colSpan={5} className="p-6 text-center text-slate-500">
                    {t('Không có sản phẩm phù hợp.')}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {data && (
        <Pagination
          page={page}
          totalPages={Math.ceil(data.total / ADMIN_PAGE_SIZE)}
          onChange={(next) => update({ page: String(next) })}
        />
      )}
    </section>
  )
}

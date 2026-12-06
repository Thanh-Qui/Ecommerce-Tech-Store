import { useTranslation } from 'react-i18next'
import { useSearchParams } from 'react-router'
import ErrorBox from '../components/ErrorBox.tsx'
import Pagination from '../components/Pagination.tsx'
import ProductGrid from '../components/ProductGrid.tsx'
import { tk } from '../i18n/index.ts'
import { useBrands, useCategories, useProducts } from '../lib/queries.ts'
import type { ProductListParams, ProductSort } from '../lib/types.ts'

const PAGE_SIZE = 12

// Labels are translation keys: render them with t(...)
const SORT_OPTIONS: { value: ProductSort; label: string }[] = [
  { value: 'newest', label: tk('Mới nhất') },
  { value: 'price_asc', label: tk('Giá thấp đến cao') },
  { value: 'price_desc', label: tk('Giá cao đến thấp') },
  { value: 'name_asc', label: tk('Tên A-Z') },
]

// Price ranges in VND; "" means no limit on that side
const PRICE_RANGES = [
  { label: tk('Dưới 5 triệu'), min: '', max: '5000000' },
  { label: tk('5 - 10 triệu'), min: '5000000', max: '10000000' },
  { label: tk('10 - 20 triệu'), min: '10000000', max: '20000000' },
  { label: tk('20 - 30 triệu'), min: '20000000', max: '30000000' },
  { label: tk('Trên 30 triệu'), min: '30000000', max: '' },
]

// "12" -> 12; missing or invalid -> undefined (the API then uses its default)
function toNumber(value: string | null): number | undefined {
  if (value === null || value === '') return undefined
  const number = Number(value)
  return Number.isInteger(number) && number >= 0 ? number : undefined
}

export default function ProductListPage() {
  const { t } = useTranslation()
  // The URL is the single source of truth for the filters:
  // reload, back button and shared links all show the same results.
  const [searchParams, setSearchParams] = useSearchParams()

  const sortParam = searchParams.get('sort')
  const params: ProductListParams = {
    category: searchParams.get('category') ?? undefined,
    brand: searchParams.get('brand') ?? undefined,
    q: searchParams.get('q') ?? undefined,
    minPrice: toNumber(searchParams.get('minPrice')),
    maxPrice: toNumber(searchParams.get('maxPrice')),
    sort: SORT_OPTIONS.some((option) => option.value === sortParam)
      ? (sortParam as ProductSort)
      : 'newest',
    page: toNumber(searchParams.get('page')) || 1,
    limit: PAGE_SIZE,
  }

  const products = useProducts(params)
  const { data: categories = [] } = useCategories()
  const { data: brands = [] } = useBrands()

  // Change some filters. Any change except the page number goes back to page 1.
  function updateFilters(changes: Record<string, string | null>) {
    const next = new URLSearchParams(searchParams)
    for (const [key, value] of Object.entries(changes)) {
      if (value === null || value === '') next.delete(key)
      else next.set(key, value)
    }
    if (!('page' in changes)) next.delete('page')
    setSearchParams(next)
  }

  const category = categories.find((c) => c.slug === params.category)
  const title = params.q
    ? t('Kết quả cho "{{q}}"', { q: params.q })
    : category
      ? t(category.name)
      : t('Tất cả sản phẩm')
  const totalPages = products.data ? Math.ceil(products.data.total / PAGE_SIZE) : 0
  const activePrice = PRICE_RANGES.find(
    (range) =>
      range.min === (searchParams.get('minPrice') ?? '') &&
      range.max === (searchParams.get('maxPrice') ?? ''),
  )
  const hasFilters = [...searchParams.keys()].some((key) => key !== 'sort' && key !== 'page')

  return (
    <div className="grid gap-6 md:grid-cols-[220px_1fr]">
      <aside className="space-y-6 rounded-xl bg-white p-4 text-sm shadow-sm md:self-start">
        <fieldset>
          <legend className="mb-2 font-semibold">{t('Danh mục')}</legend>
          <select
            value={params.category ?? ''}
            onChange={(event) => updateFilters({ category: event.target.value })}
            className="w-full rounded-lg border border-slate-300 px-2 py-1.5"
            aria-label={t('Danh mục')}
          >
            <option value="">{t('Tất cả danh mục')}</option>
            {categories.map((c) => (
              <option key={c.id} value={c.slug}>
                {t(c.name)}
              </option>
            ))}
          </select>
        </fieldset>

        <fieldset>
          <legend className="mb-2 font-semibold">{t('Hãng')}</legend>
          <select
            value={params.brand ?? ''}
            onChange={(event) => updateFilters({ brand: event.target.value })}
            className="w-full rounded-lg border border-slate-300 px-2 py-1.5"
            aria-label={t('Hãng')}
          >
            <option value="">{t('Tất cả hãng')}</option>
            {brands.map((b) => (
              <option key={b.id} value={b.slug}>
                {b.name}
              </option>
            ))}
          </select>
        </fieldset>

        <fieldset>
          <legend className="mb-2 font-semibold">{t('Mức giá')}</legend>
          <div className="flex flex-wrap gap-2 md:flex-col md:items-start">
            {PRICE_RANGES.map((range) => {
              const active = range === activePrice
              return (
                <button
                  key={range.label}
                  type="button"
                  aria-pressed={active}
                  onClick={() =>
                    updateFilters(
                      active ? { minPrice: null, maxPrice: null } : { minPrice: range.min, maxPrice: range.max },
                    )
                  }
                  className={`rounded-full border px-3 py-1 ${
                    active ? 'border-brand-600 bg-brand-50 font-medium' : 'border-slate-300'
                  }`}
                >
                  {t(range.label)}
                </button>
              )
            })}
          </div>
        </fieldset>

        {hasFilters && (
          <button type="button" onClick={() => setSearchParams({})} className="text-brand-600 underline">
            {t('Xoá bộ lọc')}
          </button>
        )}
      </aside>

      <section>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold">{title}</h1>
            {products.data && <p className="text-sm text-slate-500">{t('{{n}} sản phẩm', { n: products.data.total })}</p>}
          </div>
          <select
            value={params.sort}
            onChange={(event) => updateFilters({ sort: event.target.value })}
            className="rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-sm"
            aria-label={t('Sắp xếp')}
          >
            {SORT_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {t(option.label)}
              </option>
            ))}
          </select>
        </div>

        {products.isError ? (
          <ErrorBox error={products.error} onRetry={() => products.refetch()} />
        ) : (
          // Dim the old results while the next filter/page is loading
          <div className={products.isPlaceholderData ? 'opacity-50 transition-opacity' : ''}>
            <ProductGrid products={products.data?.items} isPending={products.isPending} skeletonCount={8} />
          </div>
        )}

        <Pagination
          page={params.page ?? 1}
          totalPages={totalPages}
          onChange={(page) => {
            updateFilters({ page: String(page) })
            window.scrollTo({ top: 0, behavior: 'smooth' })
          }}
        />
      </section>
    </div>
  )
}

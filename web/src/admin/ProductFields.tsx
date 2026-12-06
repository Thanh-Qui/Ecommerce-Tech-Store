import { useTranslation } from 'react-i18next'
import { useBrands, useCategories } from '../lib/queries.ts'
import { slugify } from '../lib/slug.ts'
import { ADMIN_INPUT, type ProductFormValue } from './product-form.ts'

type Props = {
  value: ProductFormValue
  onChange: (value: ProductFormValue) => void
  // Create page: typing the name also fills the slug (until the slug is edited by hand)
  autoSlug?: boolean
}

// The product inputs, shared by the create and the edit page.
// "Controlled from the parent": the parent owns the state, this component only shows it.
export default function ProductFields({ value, onChange, autoSlug = false }: Props) {
  const { t } = useTranslation()
  const { data: categories = [] } = useCategories()
  const { data: brands = [] } = useBrands()
  const set = (changes: Partial<ProductFormValue>) => onChange({ ...value, ...changes })

  function changeName(name: string) {
    const followsName = autoSlug && value.slug === slugify(value.name)
    set(followsName ? { name, slug: slugify(name) } : { name })
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <label className="text-sm">
        {t('Danh mục')}
        <select value={value.categoryId} onChange={(e) => set({ categoryId: e.target.value })} className={ADMIN_INPUT}>
          <option value="">{t('-- Chọn danh mục --')}</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {t(c.name)}
            </option>
          ))}
        </select>
      </label>
      <label className="text-sm">
        {t('Hãng')}
        <select value={value.brandId} onChange={(e) => set({ brandId: e.target.value })} className={ADMIN_INPUT}>
          <option value="">{t('-- Chọn hãng --')}</option>
          {brands.map((b) => (
            <option key={b.id} value={b.id}>
              {b.name}
            </option>
          ))}
        </select>
      </label>
      <label className="text-sm">
        {t('Tên sản phẩm')}
        <input value={value.name} onChange={(e) => changeName(e.target.value)} className={ADMIN_INPUT} />
      </label>
      <label className="text-sm">
        {t('Slug (đường dẫn)')}
        <input value={value.slug} onChange={(e) => set({ slug: e.target.value })} className={ADMIN_INPUT} />
      </label>
      <label className="text-sm sm:col-span-2">
        {t('Mô tả ngắn')}
        <input
          value={value.shortDescription}
          onChange={(e) => set({ shortDescription: e.target.value })}
          className={ADMIN_INPUT}
        />
      </label>
      <label className="text-sm">
        {t('Mô tả chi tiết')}
        <textarea
          value={value.description}
          onChange={(e) => set({ description: e.target.value })}
          rows={5}
          className={ADMIN_INPUT}
        />
      </label>
      <label className="text-sm">
        {t('Thông số (mỗi dòng "khoá: giá trị", ví dụ')} <code>screen: 6.1 inch OLED</code>)
        <textarea
          value={value.specsText}
          onChange={(e) => set({ specsText: e.target.value })}
          rows={5}
          className={`${ADMIN_INPUT} font-mono`}
        />
      </label>
      <div className="flex gap-6 text-sm sm:col-span-2">
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={value.isActive} onChange={(e) => set({ isActive: e.target.checked })} />
          {t('Đang bán (hiện trên cửa hàng)')}
        </label>
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={value.isFeatured} onChange={(e) => set({ isFeatured: e.target.checked })} />
          {t('Nổi bật (trang chủ)')}
        </label>
      </div>
    </div>
  )
}

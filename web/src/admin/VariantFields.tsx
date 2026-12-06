import { useTranslation } from 'react-i18next'
import { tk } from '../i18n/index.ts'
import { ADMIN_INPUT, type VariantFormValue } from './product-form.ts'

type Props = {
  value: VariantFormValue
  onChange: (value: VariantFormValue) => void
}

const FIELDS: { key: keyof VariantFormValue; label: string; type?: string; placeholder?: string }[] = [
  { key: 'sku', label: 'SKU', placeholder: 'GP10-128-BLK' },
  { key: 'name', label: tk('Tên phiên bản'), placeholder: tk('128GB - Đen') },
  { key: 'color', label: tk('Màu'), placeholder: tk('Đen') },
  { key: 'storage', label: tk('Dung lượng'), placeholder: '128GB' },
  { key: 'price', label: tk('Giá (đ)'), type: 'number' },
  { key: 'salePrice', label: tk('Giá KM (đ)'), type: 'number' },
  { key: 'stock', label: tk('Tồn kho'), type: 'number' },
]

// The inputs of ONE variant, used for the variant rows of the create page
// and for the "Thêm phiên bản" form of the edit page
export default function VariantFields({ value, onChange }: Props) {
  const { t } = useTranslation()
  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-7">
      {FIELDS.map((field) => (
        <label key={field.key} className="text-xs text-slate-500">
          {t(field.label)}
          <input
            type={field.type ?? 'text'}
            min={field.type === 'number' ? 0 : undefined}
            value={value[field.key]}
            placeholder={field.placeholder && t(field.placeholder)}
            onChange={(e) => onChange({ ...value, [field.key]: e.target.value })}
            className={ADMIN_INPUT}
          />
        </label>
      ))}
    </div>
  )
}

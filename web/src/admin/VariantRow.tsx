import { useState } from 'react'
import { ApiError } from '../lib/api.ts'
import type { AdminVariant } from '../lib/types.ts'
import { useUpdateVariant } from './admin-products.ts'

const CELL_INPUT = 'w-28 rounded border border-slate-300 px-2 py-1 text-right text-sm'

type Props = { productId: number; variant: AdminVariant }

// One editable row: price, sale price, stock, on/off. "Lưu" sends only what changed.
export default function VariantRow({ productId, variant }: Props) {
  const updateVariant = useUpdateVariant(productId)
  const [price, setPrice] = useState(String(variant.price))
  const [salePrice, setSalePrice] = useState(variant.salePrice === null ? '' : String(variant.salePrice))
  const [stock, setStock] = useState(String(variant.stock))
  const [isActive, setIsActive] = useState(variant.isActive)
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null)

  // Typing again hides the result of the previous save
  const edit = (setter: (value: string) => void) => (event: { target: { value: string } }) => {
    setter(event.target.value)
    setMessage(null)
  }

  // Compare with what the server has, field by field
  const changes: Record<string, number | boolean | null> = {}
  if (Number(price) !== variant.price) changes.price = Number(price)
  const newSale = salePrice === '' ? null : Number(salePrice)
  if (newSale !== variant.salePrice) changes.salePrice = newSale
  if (Number(stock) !== variant.stock) changes.stock = Number(stock)
  if (isActive !== variant.isActive) changes.isActive = isActive
  const dirty = Object.keys(changes).length > 0

  async function save() {
    setMessage(null)
    try {
      await updateVariant.mutateAsync({ id: variant.id, ...changes })
      setMessage({ ok: true, text: 'Đã lưu' })
    } catch (error) {
      setMessage({ ok: false, text: error instanceof ApiError ? error.message : 'Có lỗi xảy ra' })
    }
  }

  return (
    <tr className={`border-t border-slate-100 ${isActive ? '' : 'bg-slate-50 text-slate-400'}`}>
      <td className="p-2 font-mono text-xs">{variant.sku}</td>
      <td className="p-2">{variant.name}</td>
      <td className="p-2">
        <input
          type="number"
          min={0}
          aria-label={`Giá ${variant.sku}`}
          value={price}
          onChange={edit(setPrice)}
          className={CELL_INPUT}
        />
      </td>
      <td className="p-2">
        <input
          type="number"
          min={0}
          aria-label={`Giá KM ${variant.sku}`}
          value={salePrice}
          placeholder="Không"
          onChange={edit(setSalePrice)}
          className={CELL_INPUT}
        />
      </td>
      <td className="p-2">
        <input
          type="number"
          min={0}
          aria-label={`Tồn kho ${variant.sku}`}
          value={stock}
          onChange={edit(setStock)}
          className={`${CELL_INPUT} w-20`}
        />
      </td>
      <td className="p-2 text-center">
        <input
          type="checkbox"
          aria-label={`Đang bán ${variant.sku}`}
          checked={isActive}
          onChange={(e) => {
            setIsActive(e.target.checked)
            setMessage(null)
          }}
        />
      </td>
      <td className="p-2">
        <button
          type="button"
          onClick={save}
          disabled={!dirty || updateVariant.isPending}
          className="rounded bg-amber-400 px-3 py-1 text-sm font-medium text-slate-900 disabled:opacity-30"
        >
          Lưu
        </button>
        {message && (
          <p role={message.ok ? 'status' : 'alert'} className={`mt-1 text-xs ${message.ok ? 'text-emerald-700' : 'text-red-600'}`}>
            {message.text}
          </p>
        )}
      </td>
    </tr>
  )
}

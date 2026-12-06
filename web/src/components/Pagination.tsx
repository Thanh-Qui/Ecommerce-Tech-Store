import { useTranslation } from 'react-i18next'

type Props = {
  page: number
  totalPages: number
  onChange: (page: number) => void
}

// Page numbers to show, e.g. page 6 of 12 -> [1, '…', 5, 6, 7, '…', 12]
function pageItems(page: number, totalPages: number): (number | '…')[] {
  const pages = new Set([1, totalPages, page - 1, page, page + 1])
  const sorted = [...pages].filter((p) => p >= 1 && p <= totalPages).sort((a, b) => a - b)
  const items: (number | '…')[] = []
  sorted.forEach((p, index) => {
    if (index > 0 && p - sorted[index - 1] > 1) items.push('…')
    items.push(p)
  })
  return items
}

export default function Pagination({ page, totalPages, onChange }: Props) {
  const { t } = useTranslation()
  if (totalPages <= 1) return null

  const button = 'min-w-9 rounded-lg px-3 py-1.5 text-sm disabled:opacity-40'

  return (
    <nav aria-label={t('Phân trang')} className="mt-6 flex flex-wrap items-center justify-center gap-1">
      <button type="button" className={`${button} bg-white`} disabled={page <= 1} onClick={() => onChange(page - 1)}>
        ‹ {t('Trước')}
      </button>
      {pageItems(page, totalPages).map((item, index) =>
        item === '…' ? (
          <span key={`gap-${index}`} className="px-2 text-slate-400">
            …
          </span>
        ) : (
          <button
            key={item}
            type="button"
            aria-current={item === page ? 'page' : undefined}
            className={`${button} ${item === page ? 'bg-brand-600 font-semibold text-white' : 'bg-white'}`}
            onClick={() => onChange(item)}
          >
            {item}
          </button>
        ),
      )}
      <button
        type="button"
        className={`${button} bg-white`}
        disabled={page >= totalPages}
        onClick={() => onChange(page + 1)}
      >
        {t('Sau')} ›
      </button>
    </nav>
  )
}

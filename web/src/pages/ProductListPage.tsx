import { useSearchParams } from 'react-router'

// Placeholder: shows the filters read from the URL; the list task builds the real page
export default function ProductListPage() {
  const [searchParams] = useSearchParams()

  return (
    <section>
      <h1 className="text-xl font-bold">Sản phẩm</h1>
      <p className="mt-2 text-sm text-slate-500">Bộ lọc đọc từ URL:</p>
      <pre className="mt-2 rounded-lg bg-white p-4 text-sm shadow-sm">
        {JSON.stringify(Object.fromEntries(searchParams), null, 2)}
      </pre>
    </section>
  )
}

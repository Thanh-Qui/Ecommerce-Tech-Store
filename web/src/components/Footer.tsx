import { useHealth } from '../lib/queries.ts'

// The Part 1 status check lives on as a small line in the footer
export default function Footer() {
  // isPending: still loading; isError: request failed (API down -> 503 or no answer)
  const { data, isPending, isError } = useHealth()
  const dbUp = isPending ? null : !isError && data.database === 'up'

  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto flex max-w-6xl flex-wrap justify-between gap-2 px-4 py-4 text-xs text-slate-500">
        <p>© TechStore - dự án học NestJS + SQL Server + React</p>
        <p>
          SQL Server:{' '}
          {dbUp === null && 'đang kiểm tra...'}
          {dbUp === true && <span className="text-emerald-700">đã kết nối</span>}
          {dbUp === false && <span className="text-red-600">không kết nối được</span>}
        </p>
      </div>
    </footer>
  )
}

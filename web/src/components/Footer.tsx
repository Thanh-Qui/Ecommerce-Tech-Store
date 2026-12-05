import { useEffect, useState } from 'react'

type Health = { status: 'ok' | 'error'; database: 'up' | 'down' }

// The Part 1 status check lives on as a small line in the footer
export default function Footer() {
  const [dbUp, setDbUp] = useState<boolean | null>(null)

  useEffect(() => {
    fetch('/api/v1/health')
      .then((res) => res.json() as Promise<Health>)
      .then((health) => setDbUp(health.database === 'up'))
      .catch(() => setDbUp(false))
  }, [])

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

import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import ErrorBox from '../components/ErrorBox.tsx'
import { usePhotoCredits } from '../lib/credits.ts'

// The free licenses of the photos (CC BY, CC BY-SA) require naming the author,
// the license and the source. This page does that for every photo in the shop.
export default function CreditsPage() {
  const { t } = useTranslation()
  const { data: credits, isPending, isError, error, refetch } = usePhotoCredits()

  return (
    <section className="space-y-5">
      <div className="rounded-2xl bg-white p-6 shadow-sm">
        <h1 className="text-xl font-bold">{t('Nguồn ảnh sản phẩm')}</h1>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-600">
          {t(
            'Ảnh thật của sản phẩm được lấy từ Wikimedia Commons, theo giấy phép tự do của từng tác giả. Sản phẩm chưa có ảnh tự do dùng hình minh hoạ do TechStore tự vẽ.',
          )}
        </p>
      </div>

      {isError ? (
        <ErrorBox error={error} onRetry={() => refetch()} />
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {isPending &&
            Array.from({ length: 6 }, (_, i) => <li key={i} className="h-28 animate-pulse rounded-2xl bg-slate-200" />)}
          {credits?.map((credit) => (
            <li key={credit.slug} className="flex gap-3 rounded-2xl bg-white p-3 shadow-sm">
              <Link to={`/san-pham/${credit.slug}`} className="shrink-0">
                <img src={credit.file} alt="" loading="lazy" className="size-24 rounded-xl bg-slate-100 object-cover" />
              </Link>
              <div className="min-w-0 text-sm">
                <a
                  href={credit.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="line-clamp-2 font-medium text-slate-800 hover:text-brand-600 hover:underline"
                >
                  {credit.title.replace(/^File:/, '')}
                </a>
                <p className="mt-1 truncate text-slate-500">
                  {t('Tác giả')}: {credit.author}
                </p>
                <a
                  href={credit.licenseUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1 inline-block rounded-md bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-600 hover:bg-brand-50 hover:text-brand-600"
                >
                  {credit.license}
                </a>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

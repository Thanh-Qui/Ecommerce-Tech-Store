import { useTranslation } from 'react-i18next'

type Props = {
  error: Error
  onRetry?: () => void
}

// Shown when a query fails. error.message already holds the API's message (see lib/api.ts)
export default function ErrorBox({ error, onRetry }: Props) {
  const { t } = useTranslation()
  return (
    <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
      <p>{error.message}</p>
      {onRetry && (
        <button type="button" onClick={onRetry} className="mt-2 font-medium underline">
          {t('Thử lại')}
        </button>
      )}
    </div>
  )
}

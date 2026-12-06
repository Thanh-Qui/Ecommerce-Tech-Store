import { useTranslation } from 'react-i18next'
import { LANGUAGES, type Language } from '../i18n/index.ts'

const LABELS: Record<Language, string> = { vi: 'VI', en: 'EN' }
const NAMES: Record<Language, string> = { vi: 'Tiếng Việt', en: 'English' }

type Props = {
  // "dark" on the red header, "light" on white backgrounds (admin)
  tone?: 'dark' | 'light'
}

// VI | EN toggle. The choice is saved in localStorage (see i18n/index.ts).
export default function LanguageSwitcher({ tone = 'dark' }: Props) {
  const { i18n } = useTranslation()
  const frame = tone === 'dark' ? 'bg-white/15 ring-white/25' : 'bg-slate-100 ring-slate-200'
  return (
    <div role="group" aria-label="Language / Ngôn ngữ" className={`flex rounded-lg p-0.5 text-xs font-bold ring-1 ${frame}`}>
      {LANGUAGES.map((language) => {
        const active = i18n.language === language
        const look = active
          ? 'bg-white text-brand-600 shadow-sm'
          : tone === 'dark'
            ? 'text-white/80 hover:text-white'
            : 'text-slate-500 hover:text-slate-800'
        return (
          <button
            key={language}
            type="button"
            lang={language}
            title={NAMES[language]}
            aria-pressed={active}
            onClick={() => void i18n.changeLanguage(language)}
            className={`rounded-md px-2 py-1 transition ${look}`}
          >
            {LABELS[language]}
          </button>
        )
      })}
    </div>
  )
}

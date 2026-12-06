import { Fragment, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'

// Prices and dates are formatted by plain functions (lib/format.ts), which cannot
// subscribe to language changes. Giving the app a key that changes with the language
// makes React rebuild it once, so every text, price and date switches together.
// The cart, login and cached API data live above this point and are kept.
export default function LanguageRoot({ children }: { children: ReactNode }) {
  const { i18n } = useTranslation()
  return <Fragment key={i18n.language}>{children}</Fragment>
}

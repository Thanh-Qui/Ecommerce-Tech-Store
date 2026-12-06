import { currentLanguage } from '../i18n/index.ts'

// Intl formatters are relatively slow to build: create one per language and reuse it
const LOCALES = { vi: 'vi-VN', en: 'en-US' } as const
const priceFormats = {
  vi: new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }),
  en: new Intl.NumberFormat('en-US', { style: 'currency', currency: 'VND' }),
}

// 1990000 -> "1.990.000 ₫" (vi) or "₫1,990,000" (en)
export function formatPrice(value: number): string {
  return priceFormats[currentLanguage()].format(value)
}

// 1234 -> "1.234" (vi) or "1,234" (en)
export function formatNumber(value: number, options?: Intl.NumberFormatOptions): string {
  return value.toLocaleString(LOCALES[currentLanguage()], options)
}

// "2026-12-06T03:15:00Z" -> "10:15 06/12/2026" (vi) or "12/06/2026, 10:15 AM" (en)
export function formatDateTime(iso: string): string {
  return new Date(iso).toLocaleString(LOCALES[currentLanguage()], {
    hour: '2-digit',
    minute: '2-digit',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  })
}

// "2026-12-06T03:15:00Z" -> "06/12/2026" (vi) or "12/06/2026" (en)
export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString(LOCALES[currentLanguage()])
}

import type { Language } from '../i18n/index.ts'
import type { Banner } from './types.ts'

// The banner's texts in the page language. English falls back to Vietnamese when empty.
export function bannerText(banner: Banner, language: Language) {
  const en = language === 'en'
  return {
    title: (en && banner.titleEn) || banner.title,
    subtitle: (en && banner.subtitleEn) || banner.subtitle,
    buttonText: (en && banner.buttonTextEn) || banner.buttonText,
  }
}

// A link inside the shop ("/san-pham?...") is opened with the router, others in a new tab
export function isInternalLink(url: string): boolean {
  return url.startsWith('/')
}

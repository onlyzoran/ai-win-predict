import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import de from '@/locales/de.json'
import en from '@/locales/en.json'
import es from '@/locales/es.json'
import fr from '@/locales/fr.json'
import it from '@/locales/it.json'
import ru from '@/locales/ru.json'

export const locales = ['en', 'de', 'fr', 'es', 'it', 'ru'] as const

export type Locale = (typeof locales)[number]

export const localeLabels: Record<Locale, string> = {
  en: 'English',
  de: 'Deutsch',
  fr: 'Français',
  es: 'Español',
  it: 'Italiano',
  ru: 'Русский',
}

function detectLocale(): Locale {
  if (typeof navigator === 'undefined') return 'en'
  const language = navigator.language.toLowerCase()
  const match = locales.find((code) => language === code || language.startsWith(`${code}-`))
  return match ?? 'en'
}

function readStoredLocale(): Locale {
  try {
    const raw = localStorage.getItem('locale')
    if (!raw) return detectLocale()
    const parsed = JSON.parse(raw) as unknown
    if (typeof parsed === 'string' && locales.includes(parsed as Locale)) {
      return parsed as Locale
    }
  } catch {
    /* ignore */
  }
  return detectLocale()
}

function applyDocumentLang(value: Locale) {
  document.documentElement.lang = value
}

const initialLocale = readStoredLocale()
applyDocumentLang(initialLocale)

void i18n.use(initReactI18next).init({
  resources: {
    en: { translation: en },
    de: { translation: de },
    fr: { translation: fr },
    es: { translation: es },
    it: { translation: it },
    ru: { translation: ru },
  },
  lng: initialLocale,
  fallbackLng: 'en',
  interpolation: { escapeValue: false },
})

export function setLocale(next: Locale) {
  localStorage.setItem('locale', JSON.stringify(next))
  applyDocumentLang(next)
  void i18n.changeLanguage(next)
}

export function getLocale(): Locale {
  const lng = i18n.language
  if (locales.includes(lng as Locale)) {
    return lng as Locale
  }
  const base = lng.split('-')[0]
  if (base && locales.includes(base as Locale)) {
    return base as Locale
  }
  return 'en'
}

export default i18n

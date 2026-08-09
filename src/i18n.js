import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import en from './locales/en.json'
import hi from './locales/hi.json'
import es from './locales/es.json'
import fr from './locales/fr.json'
import de from './locales/de.json'

export const SUPPORTED_LANGS = [
  { code: 'en', name: 'English', flag: '🇺🇸' },
  { code: 'hi', name: 'हिन्दी', flag: '🇮🇳' },
  { code: 'es', name: 'Español', flag: '🇪🇸' },
  { code: 'fr', name: 'Français', flag: '🇫🇷' },
  { code: 'de', name: 'Deutsch', flag: '🇩🇪' }
]

export function initI18n(lang = 'en') {
  if (i18n.isInitialized) {
    i18n.changeLanguage(lang)
    return i18n
  }
  i18n.use(initReactI18next).init({
    resources: { en: { translation: en }, hi: { translation: hi }, es: { translation: es }, fr: { translation: fr }, de: { translation: de } },
    lng: lang,
    fallbackLng: 'en',
    interpolation: { escapeValue: false }
  })
  return i18n
}

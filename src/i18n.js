import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import uzTranslation from './locales/uz/translation.js'
import ruTranslation from './locales/ru/translation.js'

const savedLanguage =
  typeof window !== 'undefined' ? window.localStorage.getItem('barbershop_language') : null

i18n.use(initReactI18next).init({
  resources: {
    uz: {
      translation: uzTranslation,
    },
    ru: {
      translation: ruTranslation,
    },
  },
  lng: savedLanguage || 'uz',
  fallbackLng: 'uz',
  interpolation: {
    escapeValue: false,
  },
  react: {
    useSuspense: false,
  },
})

i18n.on('languageChanged', (language) => {
  if (typeof window !== 'undefined') {
    window.localStorage.setItem('barbershop_language', language)
  }
})

export default i18n

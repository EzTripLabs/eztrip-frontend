import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import { translationEnUs } from '../i18n/en-us'
import { translationPtBr } from '../i18n/pt-br'

i18n.use(initReactI18next).init({
  resources: {
    en: { translation: translationEnUs },
    pt: { translation: translationPtBr },
  },
  lng: 'pt',
  keySeparator: false,
  interpolation: {
    escapeValue: false,
  },
})

// biome-ignore lint/style/noDefaultExport: Padrão do i18next
export default i18n

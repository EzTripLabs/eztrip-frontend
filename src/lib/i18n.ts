import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import { resources } from '@/i18n'

i18n.use(initReactI18next).init({
  resources,
  lng: 'ptBR',
  keySeparator: false,
  interpolation: {
    escapeValue: false,
  },
})

// biome-ignore lint/style/noDefaultExport: Padrão do i18next
export default i18n

import { type Locale } from 'date-fns'
import { enUS, ptBR } from 'date-fns/locale'
import { useTranslation } from 'react-i18next'

const localeMap: Record<string, Locale> = {
  'ptBR': ptBR,
  'enUS': enUS,
}

export const useGetLocale = () => {
  const { i18n } = useTranslation()
  const locale = localeMap[i18n.language] ?? ptBR

  return { locale }
}

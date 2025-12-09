import { format, type Locale } from 'date-fns'
import { enUS, ptBR } from 'date-fns/locale'
import { useTranslation } from 'react-i18next'

const localeMap: Record<string, Locale> = {
  'ptBR': ptBR,
  'enUS': enUS,
}

export const useFormatDate = () => {
  const { i18n } = useTranslation()
  const locale = localeMap[i18n.language] ?? enUS

  function formatDate(date: Date, pattern = 'PPP') {
    return format(date, pattern, { locale })
  }

  return { formatDate }
}

import { format } from 'date-fns'
import { useGetLocale } from './use-get-locale'

export const useFormatDate = () => {
  const { locale } = useGetLocale()

  const formatDate = (date: Date, pattern = 'PPP') => format(date, pattern, { locale })

  return { formatDate }
}

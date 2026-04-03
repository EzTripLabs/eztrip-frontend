import { format } from 'date-fns'
import { useGetLocale } from './use-get-locale'

export const useFormatDate = () => {
  const { locale } = useGetLocale()

  const formatDate = (date: Parameters<typeof format>[0], pattern: Parameters<typeof format>[1] = 'PPP') =>
    format(date, pattern, { locale })

  return { formatDate }
}

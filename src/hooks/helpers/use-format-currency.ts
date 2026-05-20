import { useCallback } from 'react'

const CURRENCY_TO_LOCALE: Record<string, string> = {
  BRL: 'pt-BR',
  USD: 'en-US',
  EUR: 'de-DE',
}

export const useFormatCurrency = () => {
  return useCallback((amount: number, currency: string) => {
    const locale = CURRENCY_TO_LOCALE[currency] ?? 'en-US'
    return new Intl.NumberFormat(locale, { style: 'currency', currency }).format(amount)
  }, [])
}

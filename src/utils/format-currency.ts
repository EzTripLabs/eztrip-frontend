const CURRENCY_LOCALE_MAP: Record<string, string> = {
  BRL: 'pt-BR',
  USD: 'en-US',
  EUR: 'en-US',
}

export const formatCurrency = (amount: number, currency: string) => {
  const locale = CURRENCY_LOCALE_MAP[currency] ?? 'en-US'
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
  }).format(amount)
}

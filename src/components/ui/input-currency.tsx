import { forwardRef } from 'react'
import CurrencyInput from 'react-currency-input-field'
import { Input } from '@/components/ui/input'

const CURRENCY_CONFIG: Record<string, { symbol: string; decimal: string; group: string }> = {
  BRL: { symbol: 'R$', decimal: ',', group: '.' },
  USD: { symbol: 'US$', decimal: '.', group: ',' },
  EUR: { symbol: '€', decimal: '.', group: ',' },
}

// Caracteres cleaned (dígitos + separador decimal) — "1000000,00" = 10 chars (até R$ 1.000.000,00)
const MAX_LENGTH = 10

type InputCurrencyProps = {
  id?: string
  currency: string
  value: string | undefined
  onChange: (val: string) => void
  onBlur: () => void
}

export const InputCurrency = forwardRef<HTMLInputElement, InputCurrencyProps>(
  ({ id, currency, value, onChange, onBlur }, ref) => {
    const config = CURRENCY_CONFIG[currency] ?? CURRENCY_CONFIG.BRL

    return (
      <CurrencyInput
        id={id}
        ref={ref}
        customInput={Input}
        prefix={`${config.symbol} `}
        decimalSeparator={config.decimal}
        groupSeparator={config.group}
        decimalsLimit={2}
        decimalScale={2}
        allowNegativeValue={false}
        disableAbbreviations
        maxLength={MAX_LENGTH}
        placeholder={`${config.symbol} 0${config.decimal}00`}
        value={value ?? ''}
        onValueChange={(_, __, values) => {
          if (values?.float == null) {
            onChange('')
            return
          }
          onChange(values.float.toFixed(2))
        }}
        onBlur={onBlur}
      />
    )
  },
)

InputCurrency.displayName = 'InputCurrency'

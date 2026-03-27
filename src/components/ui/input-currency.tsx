import React, { forwardRef, useEffect, useRef, useState } from 'react'
import { Input } from '@/components/ui/input'

const CURRENCY_CONFIG: Record<string, { symbol: string; decimal: ',' | '.' }> = {
  BRL: { symbol: 'R$', decimal: ',' },
  USD: { symbol: 'US$', decimal: '.' },
  EUR: { symbol: '€', decimal: '.' },
}

const CENTS_PER_UNIT = 100
const MAX_AMOUNT_IN_CENTS = 100_000_000 // 1.000.000,00

const decimalStringToCents = (decimalString: string | undefined): string => {
  if (!decimalString) {
    return ''
  }
  const amount = Number.parseFloat(decimalString)
  if (Number.isNaN(amount) || amount === 0) {
    return ''
  }
  return Math.round(amount * CENTS_PER_UNIT).toString()
}

const centsToDecimalString = (centsDigits: string): string =>
  (Number.parseInt(centsDigits, 10) / CENTS_PER_UNIT).toFixed(2)

const formatCentsAsDisplay = (centsDigits: string, symbol: string, decimal: string): string => {
  if (!centsDigits) {
    return ''
  }
  const paddedDigits = centsDigits.padStart(3, '0')
  const wholePart = Number.parseInt(paddedDigits.slice(0, -2), 10)
  const fractionalPart = paddedDigits.slice(-2)
  const locale = decimal === ',' ? 'pt-BR' : 'en-US'
  const formattedWhole = wholePart.toLocaleString(locale)
  return `${symbol} ${formattedWhole}${decimal}${fractionalPart}`
}

type InputCurrencyProps = {
  id?: string
  currency: string
  value: string | undefined
  onChange: (val: string) => void
  onBlur: () => void
}

export const InputCurrency = forwardRef<HTMLInputElement, InputCurrencyProps>(
  ({ id, currency, value, onChange, onBlur }, ref) => {
    const { symbol, decimal } = CURRENCY_CONFIG[currency] ?? CURRENCY_CONFIG.BRL
    const [centsDigits, setCentsDigits] = useState(() => decimalStringToCents(value))
    const skipExternalSyncRef = useRef(false)

    useEffect(() => {
      if (skipExternalSyncRef.current) {
        skipExternalSyncRef.current = false
        return
      }
      setCentsDigits(decimalStringToCents(value))
    }, [value])

    const displayValue = formatCentsAsDisplay(centsDigits, symbol, decimal)

    const appendDigit = (digit: string) => {
      const updatedDigits = (centsDigits + digit).replace(/^0+/, '') || digit
      if (Number.parseInt(updatedDigits, 10) > MAX_AMOUNT_IN_CENTS) {
        return
      }
      skipExternalSyncRef.current = true
      setCentsDigits(updatedDigits)
      onChange(centsToDecimalString(updatedDigits))
    }

    const removeLastDigit = () => {
      const updatedDigits = centsDigits.slice(0, -1)
      skipExternalSyncRef.current = true
      setCentsDigits(updatedDigits)
      onChange(updatedDigits ? centsToDecimalString(updatedDigits) : '')
    }

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key >= '0' && e.key <= '9') {
        e.preventDefault()
        appendDigit(e.key)
      } else if (e.key === 'Backspace') {
        e.preventDefault()
        removeLastDigit()
      }
    }

    const handleBeforeInput = (e: React.FormEvent<HTMLInputElement>) => {
      const char = (e.nativeEvent as InputEvent).data
      if (char && /^[0-9]$/.test(char)) {
        e.preventDefault()
        appendDigit(char)
      }
    }

    return (
      <Input
        id={id}
        ref={ref}
        inputMode="numeric"
        placeholder={`${symbol} 0${decimal}00`}
        value={displayValue}
        onChange={() => {}}
        onKeyDown={handleKeyDown}
        onBeforeInput={handleBeforeInput}
        onBlur={onBlur}
      />
    )
  },
)

InputCurrency.displayName = 'InputCurrency'

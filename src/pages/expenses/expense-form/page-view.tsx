import {
  ArrowLeftIcon,
  BusIcon,
  CheckIcon,
  CircleDollarSignIcon,
  CirclePlusIcon,
  HomeIcon,
  ShoppingBagIcon,
  TicketIcon,
  UtensilsIcon,
} from 'lucide-react'
import React, { useEffect, useId, useRef, useState } from 'react'
import { Controller, useWatch } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Field, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import type { ParticipantSummary } from '@/types/participant-types'
import { resolveMediaUrl } from '@/utils/resolve-media-url'
import type { useExpenseFormPageModel } from './page-model'

const EXPENSE_CATEGORIES: {
  value: string
  label: string
  icon: React.ElementType
}[] = [
  { value: 'Food', label: 'Food', icon: UtensilsIcon },
  { value: 'Transport', label: 'Transport', icon: BusIcon },
  { value: 'Accommodation', label: 'Accommodation', icon: HomeIcon },
  { value: 'Shopping', label: 'Shopping', icon: ShoppingBagIcon },
  { value: 'Entertainment', label: 'Entertainment', icon: TicketIcon },
  { value: 'Other', label: 'Other', icon: CircleDollarSignIcon },
]

const categoryPlaceholders: Record<string, { title: string; description: string }> = {
  Food: {
    title: 'e.g. Grocery store',
    description: 'e.g. Chocolate, fruits, water',
  },
  Transport: { title: 'e.g. Uber ride', description: 'e.g. Airport to hotel' },
  Accommodation: {
    title: 'e.g. Hotel booking',
    description: 'e.g. 3 nights at downtown hotel',
  },
  Shopping: {
    title: 'e.g. Souvenir shop',
    description: 'e.g. T-shirts, magnets',
  },
  Entertainment: {
    title: 'e.g. Museum tickets',
    description: 'e.g. Entry for 4 people',
  },
  Other: {
    title: 'e.g. Travel insurance',
    description: 'e.g. Coverage for the trip',
  },
}

const defaultPlaceholder = {
  title: 'e.g. Grocery store',
  description: 'e.g. Chocolate, fruits, water',
}

const CURRENCIES = [
  { value: 'BRL', label: 'BRL' },
  { value: 'USD', label: 'USD' },
  { value: 'EUR', label: 'EUR' },
]

const CURRENCY_CONFIG: Record<string, { symbol: string; decimal: ',' | '.' }> = {
  BRL: { symbol: 'R$', decimal: ',' },
  USD: { symbol: 'US$', decimal: '.' },
  EUR: { symbol: '€', decimal: '.' },
}

const CENTS_PER_UNIT = 100
const MAX_AMOUNT_IN_CENTS = 100_000_000 // R$ 1.000.000,00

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

const CurrencyInput = ({
  id,
  inputRef,
  value,
  symbol,
  decimal,
  onChange,
  onBlur,
}: {
  id: string
  inputRef: React.Ref<HTMLInputElement>
  value: string | undefined
  symbol: string
  decimal: string
  onChange: (val: string) => void
  onBlur: () => void
}) => {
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
    const exceedsLimit = Number.parseInt(updatedDigits, 10) > MAX_AMOUNT_IN_CENTS
    if (exceedsLimit) {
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
    const isDigit = e.key >= '0' && e.key <= '9'
    const isBackspace = e.key === 'Backspace'
    if (isDigit) {
      e.preventDefault()
      appendDigit(e.key)
    } else if (isBackspace) {
      e.preventDefault()
      removeLastDigit()
    }
  }

  const handleBeforeInput = (e: React.FormEvent<HTMLInputElement>) => {
    const char = (e.nativeEvent as InputEvent).data
    const isDigit = char && /^[0-9]$/.test(char)
    if (isDigit) {
      e.preventDefault()
      appendDigit(char)
    }
  }

  return (
    <Input
      id={id}
      ref={inputRef}
      inputMode="numeric"
      placeholder={`${symbol} 0${decimal}00`}
      value={displayValue}
      onChange={() => {}}
      onKeyDown={handleKeyDown}
      onBeforeInput={handleBeforeInput}
      onBlur={onBlur}
    />
  )
}

export const ExpenseFormPageView = ({
  isEditMode,
  register,
  control,
  errors,
  handleSubmitExpense,
  isAddingExpense,
  isUpdatingExpense,
  participants,
  selectedParticipantIds,
  toggleParticipant,
  goBack,
}: ReturnType<typeof useExpenseFormPageModel>) => {
  const { t } = useTranslation()

  const titleId = useId()
  const descriptionId = useId()
  const amountId = useId()

  const selectedCategory = useWatch({ control, name: 'category' })
  const selectedCurrency = useWatch({ control, name: 'currency' })
  const placeholders = categoryPlaceholders[selectedCategory] ?? defaultPlaceholder
  const { symbol, decimal } = CURRENCY_CONFIG[selectedCurrency] ?? CURRENCY_CONFIG.BRL

  return (
    <div className="w-full h-full flex flex-col items-center overflow-y-hidden">
      <header className="h-16 px-4 py-2 w-full flex items-center border-b border-border">
        <div className="flex items-center gap-1">
          <button type="button" onClick={goBack}>
            <ArrowLeftIcon className="size-6" />
          </button>

          <h1 className="text-xl font-semibold">{t(isEditMode ? 'Edit Expense' : 'Add Expense')}</h1>
        </div>
      </header>

      <form className="flex-1 w-full flex flex-col overflow-y-hidden" onSubmit={handleSubmitExpense}>
        <main className="flex-1 w-full p-4 flex flex-col gap-1 overflow-y-auto">
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor={titleId}>{t('Title')}</FieldLabel>
              <Input id={titleId} placeholder={t(placeholders.title)} maxLength={200} {...register('title')} />
              <FieldError>{t(errors.title?.message ?? '')}</FieldError>
            </Field>

            <Field>
              <FieldLabel htmlFor={descriptionId}>{t('Description')}</FieldLabel>
              <Input
                id={descriptionId}
                placeholder={t(placeholders.description)}
                maxLength={500}
                {...register('description')}
              />
              <FieldError>{t(errors.description?.message ?? '')}</FieldError>
            </Field>

            <Field>
              <FieldLabel>{t('Category')}</FieldLabel>
              <Controller
                control={control}
                name="category"
                render={({ field: { onChange, value } }) => {
                  const selectedCat = EXPENSE_CATEGORIES.find(c => c.value === value)
                  const SelectedIcon = selectedCat?.icon

                  return (
                    <Select value={value} onValueChange={onChange}>
                      <SelectTrigger className="w-full">
                        {selectedCat ? (
                          <div className="flex items-center gap-2">
                            {SelectedIcon && <SelectedIcon className="size-4 text-primary shrink-0" />}
                            <span>{t(selectedCat.label)}</span>
                          </div>
                        ) : (
                          <SelectValue placeholder={t('Select a category')} />
                        )}
                      </SelectTrigger>
                      <SelectContent>
                        {EXPENSE_CATEGORIES.map(cat => {
                          const Icon = cat.icon
                          return (
                            <SelectItem key={cat.value} value={cat.value}>
                              <div className="flex items-center gap-2">
                                <Icon className="size-4 text-primary shrink-0" />
                                <span>{t(cat.label)}</span>
                              </div>
                            </SelectItem>
                          )
                        })}
                      </SelectContent>
                    </Select>
                  )
                }}
              />
              <FieldError>{t(errors.category?.message ?? '')}</FieldError>
            </Field>

            <div className="flex gap-3">
              <Field className="w-1/3">
                <FieldLabel>{t('Currency')}</FieldLabel>
                <Controller
                  control={control}
                  name="currency"
                  render={({ field: { onChange, value } }) => (
                    <Select value={value} onValueChange={onChange}>
                      <SelectTrigger className="w-full">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {CURRENCIES.map(cur => (
                          <SelectItem key={cur.value} value={cur.value}>
                            {cur.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
              </Field>

              <Field className="w-2/3">
                <FieldLabel htmlFor={amountId}>{t('Amount')}</FieldLabel>
                <Controller
                  control={control}
                  name="totalAmount"
                  render={({ field: { onChange, onBlur, value, ref } }) => (
                    <CurrencyInput
                      id={amountId}
                      inputRef={ref}
                      value={value}
                      symbol={symbol}
                      decimal={decimal}
                      onChange={onChange}
                      onBlur={onBlur}
                    />
                  )}
                />
                <FieldError>{t(errors.totalAmount?.message ?? '')}</FieldError>
              </Field>
            </div>

            <Field>
              <FieldLabel>{t('Participants')}</FieldLabel>

              <div className="flex flex-col gap-1">
                {participants.map(participant => (
                  <ParticipantToggle
                    key={participant.userId}
                    participant={participant}
                    isSelected={selectedParticipantIds.includes(participant.userId)}
                    onToggle={() => toggleParticipant(participant.userId)}
                  />
                ))}
              </div>

              <FieldError>{t(errors.participantIds?.message ?? '')}</FieldError>
            </Field>
          </FieldGroup>
        </main>

        <section className="w-full p-4">
          <Button type="submit" className="w-full" disabled={isAddingExpense || isUpdatingExpense}>
            {!isEditMode && <CirclePlusIcon className="size-4" />}
            {t(isEditMode ? 'Save' : 'Add expense')}
          </Button>
        </section>
      </form>
    </div>
  )
}

const ParticipantToggle = ({
  participant,
  isSelected,
  onToggle,
}: {
  participant: ParticipantSummary
  isSelected: boolean
  onToggle: () => void
}) => {
  return (
    <button
      type="button"
      className="w-full p-2 flex items-center gap-3 rounded-lg hover:bg-secondary/50 transition-colors"
      onClick={onToggle}
    >
      <div
        className={`size-5 rounded-sm border-2 flex items-center justify-center shrink-0 transition-colors ${
          isSelected ? 'bg-primary border-primary' : 'border-muted-foreground'
        }`}
      >
        {isSelected && <CheckIcon className="size-3.5 text-primary-foreground" />}
      </div>

      <Avatar className="size-8 text-xs">
        <AvatarImage src={resolveMediaUrl(participant.avatar.url)} alt={participant.name} />
        <AvatarFallback style={{ backgroundColor: participant.avatar.color }}>
          {participant.avatar.initials}
        </AvatarFallback>
      </Avatar>

      <span className="text-sm">{participant.name}</span>
    </button>
  )
}

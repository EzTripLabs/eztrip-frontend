import { useId } from 'react'
import { Controller } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import {
  AdaptiveDialogClose,
  AdaptiveDialogContent,
  AdaptiveDialogFooter,
  AdaptiveDialogHeader,
  AdaptiveDialogRoot,
  AdaptiveDialogTitle,
} from '@/components/ui/adaptive-dialog'
import { Button } from '@/components/ui/button'
import { Field, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field'
import { InputCurrency } from '@/components/ui/input-currency'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Spinner } from '@/components/ui/spinner'
import type { useExpensesPageModel } from '../page-model'

const CURRENCIES = [
  { value: 'BRL', label: 'BRL' },
  { value: 'USD', label: 'USD' },
  { value: 'EUR', label: 'EUR' },
]

export const BudgetFormDrawer = ({
  isOpen,
  onOpenChange,
  form,
  onSubmit,
  isSubmitting,
  isEditing,
}: {
  isOpen: boolean
  onOpenChange: (open: boolean) => void
  form: ReturnType<typeof useExpensesPageModel>['budgetForm']
  onSubmit: () => void
  isSubmitting: boolean
  isEditing: boolean
}) => {
  const { t } = useTranslation()
  const {
    control,
    watch,
    formState: { errors },
  } = form

  const amountId = useId()
  const selectedCurrency = watch('currency')

  return (
    <AdaptiveDialogRoot open={isOpen} onOpenChange={onOpenChange}>
      <AdaptiveDialogContent data-testid="budget-drawer">
        <AdaptiveDialogHeader>
          <AdaptiveDialogTitle>{isEditing ? t('Edit budget') : t('Add budget')}</AdaptiveDialogTitle>
        </AdaptiveDialogHeader>

        <form onSubmit={onSubmit} className="flex flex-col gap-4 flex-1 overflow-y-auto">
          <FieldGroup className="flex-row px-4 pb-4 sm:p-0">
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
                name="amount"
                render={({ field: { onChange, onBlur, value, ref } }) => (
                  <InputCurrency
                    id={amountId}
                    ref={ref}
                    currency={selectedCurrency}
                    value={value}
                    onChange={onChange}
                    onBlur={onBlur}
                  />
                )}
              />
              <FieldError>{t(errors.amount?.message ?? '')}</FieldError>
            </Field>
          </FieldGroup>

          <AdaptiveDialogFooter>
            <Button type="submit" data-testid="budget-submit-btn" disabled={isSubmitting}>
              {isSubmitting ? <Spinner className="size-5" /> : isEditing ? t('Save') : t('Add')}
            </Button>

            <AdaptiveDialogClose asChild>
              <Button type="button" variant="outline">
                {t('Cancel')}
              </Button>
            </AdaptiveDialogClose>
          </AdaptiveDialogFooter>
        </form>
      </AdaptiveDialogContent>
    </AdaptiveDialogRoot>
  )
}

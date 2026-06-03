import { useId } from 'react'
import { Controller } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import { Drawer, DrawerClose, DrawerContent, DrawerFooter, DrawerHeader, DrawerTitle } from '@/components/ui/drawer'
import { Field, FieldError, FieldLabel } from '@/components/ui/field'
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
    <Drawer open={isOpen} onOpenChange={onOpenChange}>
      <DrawerContent data-testid="budget-drawer">
        <DrawerHeader>
          <DrawerTitle>{isEditing ? t('Edit budget') : t('Add budget')}</DrawerTitle>
        </DrawerHeader>

        <form onSubmit={onSubmit} className="flex flex-col flex-1 overflow-y-auto">
          <div className="px-4 pb-4 flex gap-3">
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
          </div>

          <DrawerFooter>
            <Button type="submit" data-testid="budget-submit-btn" className="w-full" disabled={isSubmitting}>
              {isSubmitting ? <Spinner className="size-4" /> : isEditing ? t('Save') : t('Add')}
            </Button>

            <DrawerClose asChild>
              <Button type="button" variant="outline" className="w-full">
                {t('Cancel')}
              </Button>
            </DrawerClose>
          </DrawerFooter>
        </form>
      </DrawerContent>
    </Drawer>
  )
}

import {
  BusIcon,
  CircleDollarSignIcon,
  CirclePlusIcon,
  HomeIcon,
  ShoppingBagIcon,
  TicketIcon,
  UtensilsIcon,
} from 'lucide-react'
import { useId } from 'react'
import { Controller, useWatch } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { PageHeader } from '@/components/page-header'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Field, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { InputCurrency } from '@/components/ui/input-currency'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { AccessDeniedPage } from '@/pages/access-denied/page'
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

export const ExpenseFormPageView = ({
  tripId,
  isEditMode,
  register,
  control,
  errors,
  handleSubmitExpense,
  isAddingExpense,
  isUpdatingExpense,
  isExpenseLoading,
  participants,
  selectedParticipantIds,
  toggleParticipant,
  lockedParticipantId,
  navigate,
  canAddExpense,
  canManageExpense,
}: ReturnType<typeof useExpenseFormPageModel>) => {
  const { t } = useTranslation()

  const titleId = useId()
  const descriptionId = useId()
  const amountId = useId()

  const selectedCategory = useWatch({ control, name: 'category' })
  const selectedCurrency = useWatch({ control, name: 'currency' })
  const placeholders = categoryPlaceholders[selectedCategory] ?? defaultPlaceholder

  const showAccessDeniedOnAddMode = !isEditMode && !canAddExpense
  const showAccessDeniedOnEditMode = isEditMode && !isExpenseLoading && !canManageExpense

  if (showAccessDeniedOnAddMode || showAccessDeniedOnEditMode) {
    return (
      <AccessDeniedPage
        onReachingZero={() =>
          navigate({
            to: '/trips/$tripId/expenses',
            params: {
              tripId,
            },
          })
        }
      />
    )
  }

  return (
    <div className="w-full h-full flex flex-col items-center overflow-y-hidden">
      <PageHeader title={t(isEditMode ? 'Edit Expense' : 'Add Expense')} goBackTo="/trips/$tripId/expenses" />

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
              <Textarea
                id={descriptionId}
                placeholder={t(placeholders.description)}
                maxLength={200}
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
                            {SelectedIcon && <SelectedIcon className="size-5 text-primary shrink-0" />}
                            <span>{t(selectedCat.label)}</span>
                          </div>
                        ) : (
                          <SelectValue placeholder={t('Select a category')} />
                        )}
                      </SelectTrigger>
                      <SelectContent>
                        {EXPENSE_CATEGORIES.map(({ icon: Icon, ...category }) => (
                          <SelectItem key={category.value} value={category.value} className="flex items-center gap-2">
                            <Icon className="size-5 text-primary shrink-0" />

                            <span className="text-base">{t(category.label)}</span>
                          </SelectItem>
                        ))}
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
                <FieldError>{t(errors.totalAmount?.message ?? '')}</FieldError>
              </Field>
            </div>

            <Field>
              <FieldLabel>{t('Participants')}</FieldLabel>

              <div className="flex flex-col gap-2">
                {participants.map(participant => (
                  <ParticipantToggle
                    key={participant.userId}
                    participant={participant}
                    isSelected={selectedParticipantIds.includes(participant.userId)}
                    isLocked={participant.userId === lockedParticipantId}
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
  isLocked,
  onToggle,
}: {
  participant: ParticipantSummary
  isSelected: boolean
  isLocked: boolean
  onToggle: () => void
}) => {
  return (
    <label
      key={participant.userId}
      htmlFor={participant.userId}
      className="px-3 py-2 grid grid-cols-[20px_36px_1fr] items-center gap-3 rounded-lg border border-border aria-disabled:opacity-50 aria-disabled:pointer-events-auto"
      aria-disabled={isLocked}
    >
      <Checkbox
        id={participant.userId}
        disabled={isLocked}
        checked={isSelected}
        onCheckedChange={onToggle}
        data-testid={`participant-checkbox-${participant.userId}`}
      />

      <Avatar className="size-9 text-xs">
        <AvatarImage src={resolveMediaUrl(participant.avatar.url)} alt={participant.name} />
        <AvatarFallback style={{ backgroundColor: participant.avatar.color }}>
          {participant.avatar.initials}
        </AvatarFallback>
      </Avatar>

      <span className="text-sm truncate">{participant.name}</span>
    </label>
  )
}

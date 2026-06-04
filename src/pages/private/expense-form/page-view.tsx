import {
  BusIcon,
  CircleDollarSignIcon,
  CirclePlusIcon,
  CompassIcon,
  FuelIcon,
  GiftIcon,
  HeartPulseIcon,
  HomeIcon,
  PencilIcon,
  PlaneIcon,
  PlusCircleIcon,
  ShieldCheckIcon,
  ShoppingBagIcon,
  TicketIcon,
  Trash2Icon,
  UtensilsIcon,
  WifiIcon,
} from 'lucide-react'
import { useId } from 'react'
import { Controller, useWatch } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { PageHeader } from '@/components/page-header'
import { ParticipantToggle } from '@/components/participant-toggle'
import { Button } from '@/components/ui/button'
import { Field, FieldContent, FieldDescription, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { InputCurrency } from '@/components/ui/input-currency'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { Textarea } from '@/components/ui/textarea'
import { useFormatCurrency } from '@/hooks/helpers/use-format-currency'
import { AccessDeniedPage } from '@/pages/access-denied/page'
import { EventPickerDialog } from './_components/event-picker-dialog'
import { ExpenseFormPageLoading } from './_components/expense-form-page-loading'
import { RelatedEventCard } from './_components/related-event-card'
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
  { value: 'Flight', label: 'Flight', icon: PlaneIcon },
  { value: 'Tour', label: 'Tour', icon: CompassIcon },
  { value: 'Health', label: 'Health', icon: HeartPulseIcon },
  { value: 'Insurance', label: 'Insurance', icon: ShieldCheckIcon },
  { value: 'Communication', label: 'Communication', icon: WifiIcon },
  { value: 'Fuel', label: 'Fuel', icon: FuelIcon },
  { value: 'Gifts', label: 'Gifts', icon: GiftIcon },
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
  Flight: {
    title: 'e.g. Flight ticket',
    description: 'e.g. Round trip to New York',
  },
  Tour: {
    title: 'e.g. City tour',
    description: 'e.g. Half-day guided tour',
  },
  Health: {
    title: 'e.g. Pharmacy',
    description: 'e.g. Motion sickness pills',
  },
  Insurance: {
    title: 'e.g. Travel insurance',
    description: 'e.g. 15-day coverage',
  },
  Communication: {
    title: 'e.g. SIM card',
    description: 'e.g. 10GB data plan',
  },
  Fuel: {
    title: 'e.g. Gas station',
    description: 'e.g. Full tank',
  },
  Gifts: {
    title: 'e.g. Gift shop',
    description: 'e.g. Souvenirs for family',
  },
  Other: {
    title: 'e.g. Other expense',
    description: 'e.g. Miscellaneous costs',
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
  tripSummary,
  isTripLoading,
  isEditMode,
  register,
  control,
  errors,
  handleSubmitExpense,
  isAddingExpense,
  isUpdatingExpense,
  isExpenseLoading,
  participants,
  tripEvents,
  isEventsLoading,
  selectedParticipantIds,
  toggleParticipant,
  navigate,
  canAddExpense,
  canManageExpense,
  linkedEvent,
  isEventPickerOpen,
  setIsEventPickerOpen,
  eventSearch,
  setEventSearch,
  handleLinkEvent,
  handleClearLinkedEvent,
}: ReturnType<typeof useExpenseFormPageModel>) => {
  const { t } = useTranslation()
  const formatCurrency = useFormatCurrency()

  const titleId = useId()
  const descriptionId = useId()
  const amountId = useId()
  const privateId = useId()

  const selectedCategory = useWatch({ control, name: 'category' })
  const selectedCurrency = useWatch({ control, name: 'currency' })
  const totalAmountWatched = useWatch({ control, name: 'totalAmount' })
  const placeholders = categoryPlaceholders[selectedCategory] ?? defaultPlaceholder

  const totalCents = Math.round((Number(totalAmountWatched) || 0) * 100)
  const perParticipantAmount =
    selectedParticipantIds.length > 0 ? Math.floor(totalCents / selectedParticipantIds.length) / 100 : 0
  const formatAmountPreview = (amount: number) =>
    amount > 0 ? formatCurrency(amount, selectedCurrency || 'BRL') : null

  if (isTripLoading || (isEditMode && isExpenseLoading)) {
    return <ExpenseFormPageLoading />
  }

  if (!tripSummary) {
    navigate({ to: '/trips/$tripId/not-found', params: params => params, from: '/trips/$tripId/expenses/add' })
    return
  }

  const showAccessDeniedOnAddMode = !isEditMode && !canAddExpense
  const showAccessDeniedOnEditMode = isEditMode && !isExpenseLoading && !canManageExpense

  if (showAccessDeniedOnAddMode || showAccessDeniedOnEditMode) {
    return (
      <AccessDeniedPage
        onReachingZero={() =>
          navigate({
            to: '/trips/$tripId/expenses',
            params: params => params,
            from: '/trips/$tripId/expenses/add',
          })
        }
      />
    )
  }

  return (
    <div className="w-full h-full flex flex-col items-center overflow-y-hidden">
      <PageHeader title={t(isEditMode ? 'Edit Expense' : 'Add Expense')} goBackTo="/trips/$tripId/expenses" />

      <form className="flex-1 w-full max-w-4xl flex flex-col overflow-y-hidden" onSubmit={handleSubmitExpense}>
        <main className="flex-1 w-full p-4 flex flex-col gap-1 overflow-y-auto scrollbar-hidden">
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

            <Field className="flex flex-col gap-2">
              <div className="flex items-center gap-2">
                <FieldLabel className="mr-auto text-base">{t('Related event')}</FieldLabel>

                {!!linkedEvent && (
                  <>
                    <Button type="button" variant="secondary" size="icon" onClick={() => setIsEventPickerOpen(true)}>
                      <PencilIcon />
                    </Button>

                    <Button type="button" variant="destructive" size="icon" onClick={handleClearLinkedEvent}>
                      <Trash2Icon />
                    </Button>
                  </>
                )}
              </div>

              {!!linkedEvent && (
                <RelatedEventCard
                  eventSummary={linkedEvent}
                  eventParticipants={participants.filter(p => linkedEvent?.participantsIds.includes(p.userId))}
                  onSelect={() => setIsEventPickerOpen(true)}
                />
              )}

              {!linkedEvent && (
                <button
                  type="button"
                  className="w-full p-3 flex items-center justify-center gap-2 border-2 border-dashed border-border rounded-md"
                  onClick={() => setIsEventPickerOpen(true)}
                >
                  <PlusCircleIcon className="size-6 text-muted-foreground shrink-0" />

                  <span className="text-base text-muted-foreground">{t('Link event')}</span>
                </button>
              )}
            </Field>

            <Field orientation="horizontal">
              <FieldContent>
                <FieldLabel htmlFor={privateId} className="text-sm font-medium">
                  {t('Private expense')}
                </FieldLabel>
                <FieldDescription className="text-xs">{t('Only you can see this expense')}</FieldDescription>
              </FieldContent>
              <Controller
                control={control}
                name="isPrivate"
                render={({ field: { value, onChange } }) => (
                  <Switch id={privateId} checked={value} onCheckedChange={onChange} />
                )}
              />
            </Field>

            <Field>
              <FieldLabel>{t('Participants')}</FieldLabel>

              <div className="flex flex-col gap-2">
                {participants.map(participant => {
                  const isSelected = selectedParticipantIds.includes(participant.userId)
                  const previewLabel = isSelected ? formatAmountPreview(perParticipantAmount) : null
                  return (
                    <ParticipantToggle
                      key={participant.userId}
                      participant={participant}
                      isSelected={isSelected}
                      onToggle={() => toggleParticipant(participant.userId)}
                      rightContent={
                        previewLabel ? (
                          <span className="text-sm font-medium text-foreground">{previewLabel}</span>
                        ) : null
                      }
                    />
                  )
                })}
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

      <EventPickerDialog
        isOpen={isEventPickerOpen}
        onClose={() => setIsEventPickerOpen(false)}
        events={tripEvents}
        participants={participants}
        search={eventSearch}
        onSearchChange={setEventSearch}
        onSelectEvent={handleLinkEvent}
        isLoading={isEventsLoading}
      />
    </div>
  )
}

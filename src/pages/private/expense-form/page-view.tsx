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
import { ParticipantToggle } from '@/components/participant-toggle'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Field, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { InputCurrency } from '@/components/ui/input-currency'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { AccessDeniedPage } from '@/pages/access-denied/page'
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
  tripSummary,
  isTripLoading,
  isEditMode,
  register,
  control,
  errors,
  handleSubmitExpense,
  isAddingExpense,
  isAddingExpenseFromEvent,
  isUpdatingExpense,
  isExpenseLoading,
  participants,
  tripEvents,
  selectedParticipantIds,
  toggleParticipant,
  lockedParticipantId,
  navigate,
  canAddExpense,
  canManageExpense,
  hasLinkedEvent,
  linkedEvent,
  isEventPickerOpen,
  setIsEventPickerOpen,
  eventSearch,
  setEventSearch,
  handleLinkEvent,
  handleClearLinkedEvent,
}: ReturnType<typeof useExpenseFormPageModel>) => {
  const { t } = useTranslation()

  const titleId = useId()
  const descriptionId = useId()
  const amountId = useId()

  const selectedCategory = useWatch({ control, name: 'category' })
  const selectedCurrency = useWatch({ control, name: 'currency' })
  const placeholders = categoryPlaceholders[selectedCategory] ?? defaultPlaceholder

  if (!tripSummary && !isTripLoading) {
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

            {!isEditMode && (
              <Field>
                <div className="flex items-center justify-between gap-3">
                  <FieldLabel>{t('Related event')}</FieldLabel>

                  {hasLinkedEvent && (
                    <Button type="button" variant="ghost" size="sm" onClick={handleClearLinkedEvent}>
                      {t('Remove')}
                    </Button>
                  )}
                </div>

                <button
                  type="button"
                  className="w-full rounded-md border border-border bg-card px-3 py-3 text-left"
                  onClick={() => setIsEventPickerOpen(true)}
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-medium">{linkedEvent?.name ?? t('Link event')}</p>
                      <p className="text-xs text-muted-foreground">
                        {linkedEvent
                          ? t('Participants from event')
                          : t('Choose an event to use its participants in this expense.')}
                      </p>
                    </div>

                    <span className="text-xs text-muted-foreground">{t(linkedEvent ? 'Change' : 'Add')}</span>
                  </div>
                </button>
              </Field>
            )}

            <Field>
              <FieldLabel>{t('Participants')}</FieldLabel>

              {linkedEvent && (
                <p className="text-xs text-muted-foreground">
                  {t('Inherited from event: {{eventName}}', { eventName: linkedEvent.name })}
                </p>
              )}

              <div className="flex flex-col gap-2">
                {participants.map(participant => (
                  <ParticipantToggle
                    key={participant.userId}
                    participant={participant}
                    isSelected={selectedParticipantIds.includes(participant.userId)}
                    isDisabled={participant.userId === lockedParticipantId}
                    onToggle={() => toggleParticipant(participant.userId)}
                  />
                ))}
              </div>

              <FieldError>{t(errors.participantIds?.message ?? '')}</FieldError>
            </Field>
          </FieldGroup>
        </main>

        <section className="w-full p-4">
          <Button
            type="submit"
            className="w-full"
            disabled={isAddingExpense || isAddingExpenseFromEvent || isUpdatingExpense}
          >
            {!isEditMode && <CirclePlusIcon className="size-4" />}
            {t(isEditMode ? 'Save' : 'Add expense')}
          </Button>
        </section>
      </form>

      <Dialog open={isEventPickerOpen} onOpenChange={setIsEventPickerOpen}>
        <DialogContent showCloseButton={false}>
          <DialogHeader>
            <DialogTitle>{t('Link event')}</DialogTitle>
          </DialogHeader>

          <p className="text-sm text-muted-foreground">{t('Choose an event to use its participants in this expense.')}</p>

          <Input value={eventSearch} onChange={e => setEventSearch(e.target.value)} placeholder={t('Search events...')} />

          <div className="max-h-72 overflow-y-auto">
            <div className="flex flex-col gap-2">
              {isExpenseLoading ? null : tripEvents.length > 0 ? (
                tripEvents.map(event => (
                  <button
                    key={event.id}
                    type="button"
                    className="w-full rounded-md border border-border bg-card px-3 py-3 text-left hover:bg-accent/50"
                    onClick={() => handleLinkEvent(event)}
                  >
                    <p className="text-sm font-medium">{event.name}</p>
                    {event.description && <p className="text-xs text-muted-foreground line-clamp-2">{event.description}</p>}
                  </button>
                ))
              ) : (
                <p className="py-4 text-sm text-center text-muted-foreground">
                  {eventSearch ? t('No events found') : t('No events registered in this trip yet.')}
                </p>
              )}
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setIsEventPickerOpen(false)}>
              {t('Cancel')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

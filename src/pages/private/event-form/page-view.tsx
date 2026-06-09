import { format, parseISO } from 'date-fns'
import { CirclePlusIcon } from 'lucide-react'
import { useId } from 'react'
import { Controller, useWatch } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { DatePicker } from '@/components/date-picker'
import { PageHeader } from '@/components/page-header'
import { ParticipantToggle } from '@/components/participant-toggle'
import { Button } from '@/components/ui/button'
import { Field, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Spinner } from '@/components/ui/spinner'
import { Textarea } from '@/components/ui/textarea'
import { cn } from '@/lib/utils'
import { AccessDeniedPage } from '@/pages/access-denied/page'
import { type AvgCost, EVENT_TYPES, type EventType, getEventTypeLabel } from '@/types/event-types'
import { EventFormPageLoading } from './_components/event-form-page-loading'
import type { useEventFormPageModel } from './page-model'

export const EventFormPageView = ({
  tripSummary,
  isTripLoading,
  isEventLoading,
  isEditMode,
  form,
  handleSubmit,
  isSubmittingForm,
  participants,
  canAddEvent,
  canEdit,
}: ReturnType<typeof useEventFormPageModel>) => {
  const { t } = useTranslation()
  const {
    register,
    control,
    formState: { errors },
  } = form

  const nameId = useId()
  const descriptionId = useId()
  const addressId = useId()
  const dateId = useId()
  const startTimeId = useId()
  const endTimeId = useId()

  const minDate = tripSummary?.startAt ? toCalendarDate(tripSummary.startAt) : undefined
  const maxDate = tripSummary?.endAt ? toCalendarDate(tripSummary.endAt) : undefined

  if (isTripLoading || (isEditMode && isEventLoading)) {
    return <EventFormPageLoading />
  }

  const showAccessDenied = (!isEditMode && !canAddEvent) || (isEditMode && !canEdit)
  if (showAccessDenied) {
    return <AccessDeniedPage onReachingZero={() => {}} />
  }

  return (
    <div className="w-full h-full flex flex-col items-center overflow-y-hidden">
      <PageHeader title={t(isEditMode ? 'Edit place' : 'Add place')} goBackTo="/trips/$tripId/events" />

      <form className="flex-1 w-full max-w-4xl flex flex-col overflow-y-hidden" onSubmit={handleSubmit}>
        <main className="flex-1 w-full p-4 flex flex-col gap-1 overflow-y-auto scrollbar-hidden">
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor={nameId}>{t('Place name')}</FieldLabel>
              <Input id={nameId} type="text" placeholder={t('e.g. Cristo Redentor')} {...register('name')} />
              <FieldError>{t(errors.name?.message ?? '')}</FieldError>
            </Field>

            <Field>
              <FieldLabel htmlFor={descriptionId}>
                {t('Description')} <span className="text-xs text-muted-foreground font-normal">({t('optional')})</span>
              </FieldLabel>
              <Textarea
                id={descriptionId}
                placeholder={t('Brief description of the place')}
                {...register('description')}
              />
            </Field>

            <Field>
              <FieldLabel htmlFor={addressId}>
                {t('Address')} <span className="text-xs text-muted-foreground font-normal">({t('optional')})</span>
              </FieldLabel>
              <Textarea id={addressId} placeholder={t('e.g. Av. Paulista, 1000')} {...register('address')} />
            </Field>

            <Field>
              <FieldLabel htmlFor={dateId}>{t('Date')}</FieldLabel>
              <Controller
                control={control}
                name="date"
                render={({ field: { value, onChange } }) => (
                  <DatePicker
                    placeholder={t('Date')}
                    value={value ? parseISO(value) : undefined}
                    minDate={minDate}
                    maxDate={maxDate}
                    onChange={date => onChange(date ? format(date, 'yyyy-MM-dd') : undefined)}
                  />
                )}
              />
              <FieldError>{t(errors.date?.message ?? '')}</FieldError>
            </Field>

            <div className="flex items-start gap-4">
              <Field>
                <FieldLabel htmlFor={startTimeId}>{t('Start time')}</FieldLabel>
                <Input
                  id={startTimeId}
                  type="time"
                  className="bg-background appearance-none [&::-webkit-calendar-picker-indicator]:hidden [&::-webkit-calendar-picker-indicator]:appearance-none"
                  {...register('startTime')}
                />
                <FieldError>{t(errors.startTime?.message ?? '')}</FieldError>
              </Field>

              <Field>
                <FieldLabel htmlFor={endTimeId} className="min-w-max">
                  {t('End time')}
                  <span className="text-xs text-muted-foreground font-normal">({t('optional')})</span>
                </FieldLabel>
                <Input
                  id={endTimeId}
                  type="time"
                  className="bg-background appearance-none [&::-webkit-calendar-picker-indicator]:hidden [&::-webkit-calendar-picker-indicator]:appearance-none"
                  {...register('endTime')}
                />
              </Field>
            </div>

            <Field>
              <FieldLabel>
                {t('Average cost')} <span className="text-muted-foreground font-normal">({t('optional')})</span>
              </FieldLabel>
              <Controller
                control={control}
                name="avgCost"
                render={({ field: { value, onChange } }) => <CostSelector value={value} onChange={onChange} />}
              />
            </Field>

            <Field>
              <FieldLabel>
                {t('Event type')} <span className="text-muted-foreground font-normal">({t('optional')})</span>
              </FieldLabel>
              <Controller
                control={control}
                name="eventType"
                render={({ field: { value, onChange } }) => <EventTypeSelector value={value} onChange={onChange} />}
              />
            </Field>

            <CustomTypeField control={control} register={register} />

            {!isEditMode && participants.length > 0 && (
              <Field>
                <FieldLabel>
                  {t('Participants')} <span className="text-muted-foreground font-normal">({t('optional')})</span>
                </FieldLabel>
                <Controller
                  control={control}
                  name="participantIds"
                  render={({ field: { value, onChange } }) => (
                    <div className="flex flex-col gap-2">
                      {participants.map(participant => (
                        <ParticipantToggle
                          key={participant.userId}
                          participant={participant}
                          isSelected={value?.includes(participant.userId)}
                          onToggle={() => {
                            const current = value ?? []
                            onChange(
                              current.includes(participant.userId)
                                ? current.filter((id: string) => id !== participant.userId)
                                : [...current, participant.userId],
                            )
                          }}
                        />
                      ))}
                    </div>
                  )}
                />
                <FieldError>{t(errors.participantIds?.message ?? '')}</FieldError>
              </Field>
            )}
          </FieldGroup>
        </main>

        <section className="w-full p-4">
          <Button type="submit" className="w-full" disabled={isSubmittingForm} data-testid="event-form-submit-button">
            {isSubmittingForm ? <Spinner className="size-4" /> : !isEditMode && <CirclePlusIcon className="size-4" />}
            {isEditMode ? t('Save') : t('Add place')}
          </Button>
        </section>
      </form>
    </div>
  )
}

const toCalendarDate = (date: Date | string | undefined): Date | undefined => {
  if (!date) {
    return undefined
  }
  if (date instanceof Date) {
    return date
  }
  return parseISO(date.split('T')[0])
}

const costOptions: { value: AvgCost; label: string; activeClassName: string }[] = [
  {
    value: 'low',
    label: '$',
    activeClassName:
      'border-emerald-400 bg-emerald-100 text-emerald-700 dark:border-emerald-600 dark:bg-emerald-950 dark:text-emerald-400',
  },
  {
    value: 'medium',
    label: '$$',
    activeClassName:
      'border-amber-400 bg-amber-100 text-amber-700 dark:border-amber-600 dark:bg-amber-950 dark:text-amber-400',
  },
  {
    value: 'high',
    label: '$$$',
    activeClassName: 'border-red-400 bg-red-100 text-red-700 dark:border-red-600 dark:bg-red-950 dark:text-red-400',
  },
]

const CostSelector = ({
  value,
  onChange,
}: {
  value: string | undefined
  onChange: (value: AvgCost | undefined) => void
}) => (
  <div className="flex gap-2">
    {costOptions.map(option => (
      <button
        key={option.value}
        type="button"
        className={cn(
          'px-8 py-2 rounded-md border text-sm font-semibold transition-all',
          value === option.value
            ? option.activeClassName
            : 'border-border bg-transparent text-muted-foreground hover:bg-accent',
        )}
        onClick={() => onChange(value === option.value ? undefined : option.value)}
      >
        {option.label}
      </button>
    ))}
  </div>
)

const EventTypeSelector = ({
  value,
  onChange,
}: {
  value: string | undefined
  onChange: (value: EventType | '') => void
}) => {
  const { t } = useTranslation()
  return (
    <div className="flex flex-wrap gap-2">
      {EVENT_TYPES.map(type => {
        const isSelected = value === type
        return (
          <button
            key={type}
            type="button"
            className={cn(
              'px-3 py-1.5 rounded-full border text-sm font-medium transition-all',
              isSelected
                ? 'border-primary bg-primary/10 text-primary'
                : 'border-border bg-transparent text-muted-foreground hover:bg-accent',
            )}
            onClick={() => onChange(isSelected ? '' : type)}
          >
            {t(getEventTypeLabel(type))}
          </button>
        )
      })}
    </div>
  )
}

type CustomTypeFieldProps = {
  control: ReturnType<typeof useEventFormPageModel>['form']['control']
  register: ReturnType<typeof useEventFormPageModel>['form']['register']
}

const CustomTypeField = ({ control, register }: CustomTypeFieldProps) => {
  const { t } = useTranslation()
  const eventType = useWatch({ control, name: 'eventType' })
  if (eventType !== 'other') {
    return null
  }
  return (
    <Field>
      <FieldLabel>{t('Custom type')}</FieldLabel>
      <Input
        type="text"
        placeholder={t('e.g. Picnic at the park')}
        maxLength={60}
        data-testid="custom-type-input"
        {...register('customType')}
      />
    </Field>
  )
}

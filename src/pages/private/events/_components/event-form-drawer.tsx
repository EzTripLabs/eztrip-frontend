import { CheckIcon } from 'lucide-react'
import { useId } from 'react'
import { Controller } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { DatePicker } from '@/components/date-picker'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Drawer, DrawerClose, DrawerContent, DrawerFooter, DrawerHeader, DrawerTitle } from '@/components/ui/drawer'
import { Field, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Spinner } from '@/components/ui/spinner'
import { Textarea } from '@/components/ui/textarea'
import { cn } from '@/lib/utils'
import type { AvgCost } from '@/types/event-types'
import type { ParticipantSummary } from '@/types/participant-types'
import { resolveMediaUrl } from '@/utils/resolve-media-url'
import type { useEventsPageModel } from '../page-model'

export const EventFormDrawer = ({
  isOpen,
  onOpenChange,
  form,
  onSubmit,
  isSubmitting,
  isEditing,
  participants,
}: {
  isOpen: boolean
  onOpenChange: (open: boolean) => void
  form: ReturnType<typeof useEventsPageModel>['form']
  onSubmit: () => void
  isSubmitting: boolean
  isEditing: boolean
  participants: ParticipantSummary[]
}) => {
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

  return (
    <Drawer open={isOpen} onOpenChange={onOpenChange}>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>{isEditing ? t('Edit place') : t('Add place')}</DrawerTitle>
        </DrawerHeader>

        <form onSubmit={onSubmit} className="flex flex-col flex-1 overflow-y-auto">
          <FieldGroup className="px-4 pb-4 flex-1">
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
              <Input id={addressId} type="text" placeholder={t('e.g. Av. Paulista, 1000')} {...register('address')} />
            </Field>

            <Field>
              <FieldLabel htmlFor={dateId}>{t('Date')}</FieldLabel>
              <Controller
                control={control}
                name="date"
                render={({ field: { value, onChange } }) => (
                  <DatePicker
                    placeholder={t('Date')}
                    value={value ? new Date(value) : undefined}
                    onChange={value => onChange(value?.toISOString())}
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

            {!isEditing && participants.length > 0 && (
              <Field>
                <FieldLabel>
                  {t('Participants')} <span className="text-muted-foreground font-normal">({t('optional')})</span>
                </FieldLabel>

                <Controller
                  control={control}
                  name="participantIds"
                  render={({ field: { value, onChange } }) => (
                    <ParticipantToggleList
                      participants={participants}
                      selectedIds={value ?? []}
                      onToggle={userId => {
                        const current = value ?? []
                        onChange(
                          current.includes(userId)
                            ? current.filter((id: string) => id !== userId)
                            : [...current, userId],
                        )
                      }}
                    />
                  )}
                />
              </Field>
            )}
          </FieldGroup>

          <DrawerFooter>
            <Button type="submit" className="w-full" disabled={isSubmitting}>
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

const ParticipantToggleList = ({
  participants,
  selectedIds,
  onToggle,
}: {
  participants: ParticipantSummary[]
  selectedIds: string[]
  onToggle: (userId: string) => void
}) => {
  return (
    <div className="flex flex-col gap-1">
      {participants.map(p => {
        const isSelected = selectedIds.includes(p.userId)

        return (
          <button
            key={p.userId}
            type="button"
            className={cn(
              'flex items-center gap-3 px-3 py-2 rounded-lg transition-colors',
              isSelected ? 'bg-primary/10' : 'hover:bg-accent',
            )}
            onClick={() => onToggle(p.userId)}
          >
            <Avatar className="size-8 text-xs">
              <AvatarImage src={resolveMediaUrl(p.avatar.url)} alt={p.avatar.initials} />
              <AvatarFallback style={{ backgroundColor: p.avatar.color }}>{p.avatar.initials}</AvatarFallback>
            </Avatar>

            <span className="flex-1 text-sm text-left">{p.name}</span>

            {isSelected && <CheckIcon className="size-5 text-primary" />}
          </button>
        )
      })}
    </div>
  )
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
}) => {
  return (
    <div className="flex gap-2">
      {costOptions.map(option => (
        <button
          key={option.value}
          type="button"
          className={cn(
            'flex-1 py-2 rounded-md border text-sm font-semibold transition-all',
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
}

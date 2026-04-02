import { PopoverClose, PopoverContent } from '@radix-ui/react-popover'
import {
  ArrowLeftIcon,
  CalendarDaysIcon,
  CheckIcon,
  ClockIcon,
  EllipsisVerticalIcon,
  MapIcon,
  MapPinIcon,
  PencilIcon,
  PlusIcon,
  SparklesIcon,
  Trash2Icon,
  UsersIcon,
  XIcon,
} from 'lucide-react'
import { useId, useState } from 'react'
import { Controller } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Drawer, DrawerClose, DrawerContent, DrawerFooter, DrawerHeader, DrawerTitle } from '@/components/ui/drawer'
import { Field, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Item, ItemContent, ItemMedia, ItemTitle } from '@/components/ui/item'
import { Popover, PopoverTrigger } from '@/components/ui/popover'
import { Skeleton } from '@/components/ui/skeleton'
import { Spinner } from '@/components/ui/spinner'
import { cn } from '@/lib/utils'
import type { AvgCost, Event, EventsGroupedByDate } from '@/types/event-types'
import type { ParticipantSummary } from '@/types/participant-types'
import { resolveMediaUrl } from '@/utils/resolve-media-url'
import type { useEventsPageModel } from './page-model'

const formatDateDisplay = (isoDate: string) => {
  const date = new Date(`${isoDate}T12:00:00`)
  return date.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' })
}

const formatTimeFromDate = (isoDate: string) => {
  if (!isoDate.includes('T')) {
    return ''
  }
  return isoDate.split('T')[1].slice(0, 5)
}

export const EventsPageView = ({
  navigate,
  events,
  isLoading,
  eventsGroupedByDay,
  generateEvents,
  isGenerating,
  isEventDrawerOpen,
  setIsEventDrawerOpen,
  editingEvent,
  openAddDrawer,
  openEditDrawer,
  deleteEvent,
  form,
  handleEventFormSubmit,
  isSubmittingForm,
  participants,
  managingParticipantsItem,
  setManagingParticipantsItem,
  addParticipants,
  removeParticipant,
}: ReturnType<typeof useEventsPageModel>) => {
  const { t } = useTranslation()

  if (isLoading) {
    return <EventsPageLoading navigate={navigate} />
  }

  const hasEvent = events.length > 0

  return (
    <div className="w-full h-full flex flex-col items-center overflow-y-hidden">
      <header className="h-16 px-4 py-2 w-full flex items-center justify-between border-b border-border shrink-0">
        <div className="flex items-center gap-1">
          <button type="button" onClick={() => navigate({ to: '..' })}>
            <ArrowLeftIcon className="size-6" />
          </button>

          <h1 className="text-xl font-semibold">{t('Events')}</h1>
        </div>

        {hasEvent && (
          <Button size="icon-sm" variant="ghost" onClick={openAddDrawer}>
            <PlusIcon className="size-5" />
          </Button>
        )}
      </header>

      {!hasEvent ? (
        <EventsPageEmpty onGenerate={generateEvents} isGenerating={isGenerating} onAddManually={openAddDrawer} />
      ) : (
        <main className="w-full flex-1 overflow-y-auto">
          <div className="px-4 py-4 flex flex-col gap-6">
            {eventsGroupedByDay.map(day => (
              <DaySection
                key={day.date}
                day={day}
                participants={participants}
                onEdit={openEditDrawer}
                onDelete={deleteEvent}
                onManageParticipants={setManagingParticipantsItem}
              />
            ))}
          </div>
        </main>
      )}

      <EventFormDrawer
        isOpen={isEventDrawerOpen}
        onOpenChange={setIsEventDrawerOpen}
        form={form}
        onSubmit={handleEventFormSubmit}
        isSubmitting={isSubmittingForm}
        isEditing={!!editingEvent}
        participants={participants}
      />

      <ManageParticipantsDrawer
        event={managingParticipantsItem}
        onClose={() => setManagingParticipantsItem(null)}
        participants={participants}
        onAdd={(eventId, userIds) => addParticipants({ eventId, userIds })}
        onRemove={(eventId, userId) => removeParticipant({ eventId, userId })}
      />
    </div>
  )
}

const EventsPageEmpty = ({
  onGenerate,
  isGenerating,
  onAddManually,
}: {
  onGenerate: () => void
  isGenerating: boolean
  onAddManually: () => void
}) => {
  const { t } = useTranslation()

  return (
    <div className="flex-1 flex flex-col items-center justify-center gap-6 px-6 py-8">
      <div className="flex flex-col items-center gap-3">
        <div className="p-5 bg-secondary rounded-full">
          <MapIcon className="size-14 text-primary stroke-1" />
        </div>

        <h2 className="text-lg font-semibold text-center">{t('No event yet')}</h2>

        <p className="text-sm text-muted-foreground text-center max-w-xs">
          {t('Generate an event with AI or add places manually to start planning your trip.')}
        </p>
      </div>

      <div className="w-full max-w-xs flex flex-col gap-3">
        <Button size="lg" className="w-full gap-2" onClick={onGenerate} disabled={isGenerating}>
          {isGenerating ? <Spinner className="size-4" /> : <SparklesIcon className="size-4" />}

          <span>{isGenerating ? t('Generating...') : t('Generate with AI')}</span>
        </Button>

        <Button size="lg" variant="outline" className="w-full gap-2" onClick={onAddManually}>
          <PlusIcon className="size-4" />

          <span>{t('Add manually')}</span>
        </Button>
      </div>
    </div>
  )
}

const EventFormDrawer = ({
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

  const dateId = useId()
  const nameId = useId()
  const timeId = useId()
  const endTimeId = useId()
  const addressId = useId()
  const descriptionId = useId()

  return (
    <Drawer open={isOpen} onOpenChange={onOpenChange}>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>{isEditing ? t('Edit place') : t('Add place')}</DrawerTitle>
        </DrawerHeader>

        <form onSubmit={onSubmit} className="flex flex-col flex-1 overflow-y-auto">
          <FieldGroup className="px-4 pb-4 flex-1">
            <Field>
              <FieldLabel htmlFor={dateId}>{t('Date')}</FieldLabel>
              <Input id={dateId} type="date" {...register('date')} />
              <FieldError>{t(errors.date?.message ?? '')}</FieldError>
            </Field>

            <Field>
              <FieldLabel htmlFor={nameId}>{t('Place name')}</FieldLabel>
              <Input id={nameId} type="text" placeholder={t('e.g. Cristo Redentor')} {...register('name')} />
              <FieldError>{t(errors.name?.message ?? '')}</FieldError>
            </Field>

            <Field>
              <FieldLabel htmlFor={timeId}>{t('Start time')}</FieldLabel>
              <Input id={timeId} type="time" {...register('time')} />
              <FieldError>{t(errors.time?.message ?? '')}</FieldError>
            </Field>

            <Field>
              <FieldLabel htmlFor={endTimeId}>
                {t('End time')} <span className="text-muted-foreground font-normal">({t('optional')})</span>
              </FieldLabel>
              <Input id={endTimeId} type="time" {...register('endTime')} />
            </Field>

            <Field>
              <FieldLabel htmlFor={addressId}>
                {t('Address')} <span className="text-muted-foreground font-normal">({t('optional')})</span>
              </FieldLabel>
              <Input id={addressId} type="text" placeholder={t('e.g. Av. Paulista, 1000')} {...register('address')} />
            </Field>

            <Field>
              <FieldLabel htmlFor={descriptionId}>
                {t('Description')} <span className="text-muted-foreground font-normal">({t('optional')})</span>
              </FieldLabel>
              <Input
                id={descriptionId}
                type="text"
                placeholder={t('Brief description of the place')}
                {...register('description')}
              />
            </Field>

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
            <Avatar className="size-7 text-xs">
              <AvatarImage src={resolveMediaUrl(p.avatar.url)} alt={p.avatar.initials} />
              <AvatarFallback style={{ backgroundColor: p.avatar.color }}>{p.avatar.initials}</AvatarFallback>
            </Avatar>

            <span className="flex-1 text-sm text-left">{p.name}</span>

            {isSelected && <CheckIcon className="size-4 text-primary" />}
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

const DaySection = ({
  day,
  participants,
  onEdit,
  onDelete,
  onManageParticipants,
}: {
  day: EventsGroupedByDate
  participants: ParticipantSummary[]
  onEdit: (event: Event) => void
  onDelete: (eventId: string) => void
  onManageParticipants: (event: Event) => void
}) => {
  return (
    <section className="flex flex-col gap-3">
      <div className="flex items-center gap-2">
        <div className="flex items-center gap-1.5 bg-primary/10 text-primary px-3 py-1.5 rounded-full">
          <CalendarDaysIcon className="size-3.5 shrink-0" />

          <span className="text-xs font-semibold">{formatDateDisplay(day.date)}</span>
        </div>

        <div className="flex-1 h-px bg-border" />
      </div>

      <div className="flex flex-col gap-3">
        {day.events.map((event, index) => (
          <EventCard
            key={event.id}
            event={event}
            index={index}
            participants={participants}
            onEdit={() => onEdit(event)}
            onDelete={() => onDelete(event.id)}
            onManageParticipants={() => onManageParticipants(event)}
          />
        ))}
      </div>
    </section>
  )
}

const costConfig: Record<string, { label: string; className: string }> = {
  low: {
    label: '$',
    className: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400',
  },
  medium: {
    label: '$$',
    className: 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-400',
  },
  high: {
    label: '$$$',
    className: 'bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-400',
  },
}

const EventCard = ({
  event,
  index,
  participants,
  onEdit,
  onDelete,
  onManageParticipants,
}: {
  event: Event
  index: number
  participants: ParticipantSummary[]
  onEdit: () => void
  onDelete: () => void
  onManageParticipants: () => void
}) => {
  const { t } = useTranslation()
  const locationDetails = event.locationDetails ? JSON.parse(event.locationDetails) : null
  const cost = locationDetails?.avg_cost ? costConfig[locationDetails.avg_cost as string] : undefined

  const itemParticipants = participants.filter(p => event.participantIds.includes(p.userId))

  return (
    <div className="relative flex gap-3">
      <div className="flex flex-col items-center shrink-0">
        <div className="size-7 rounded-full bg-primary flex items-center justify-center shrink-0">
          <span className="text-xs font-bold text-primary-foreground">{index + 1}</span>
        </div>

        <div className="w-px flex-1 bg-border mt-1" />
      </div>

      <div className="flex-1 min-w-0 pb-1 mb-2">
        <div className="w-full bg-card rounded-2xl p-3 sm:p-4 flex flex-col gap-2 shadow-sm">
          <div className="flex items-start justify-between gap-2">
            <h3 className="text-sm font-semibold leading-snug min-w-0 break-words flex-1">{event.name}</h3>

            <div className="flex items-center gap-1 shrink-0">
              {cost && (
                <span className={cn('text-xs font-medium px-2 py-0.5 rounded-full', cost.className)}>{cost.label}</span>
              )}

              <Popover>
                <PopoverTrigger asChild>
                  <button type="button" className="p-0.5 rounded hover:bg-accent">
                    <EllipsisVerticalIcon className="size-4 text-muted-foreground" />
                  </button>
                </PopoverTrigger>

                <PopoverContent side="bottom" align="end" className="z-[100] bg-secondary rounded-md w-auto min-w-36">
                  <PopoverClose asChild>
                    <Item onClick={onEdit}>
                      <ItemMedia>
                        <PencilIcon className="size-4" />
                      </ItemMedia>

                      <ItemContent>
                        <ItemTitle>{t('Edit')}</ItemTitle>
                      </ItemContent>
                    </Item>
                  </PopoverClose>

                  <PopoverClose asChild>
                    <Item onClick={onManageParticipants}>
                      <ItemMedia>
                        <UsersIcon className="size-4" />
                      </ItemMedia>

                      <ItemContent>
                        <ItemTitle>{t('Participants')}</ItemTitle>
                      </ItemContent>
                    </Item>
                  </PopoverClose>

                  <PopoverClose asChild>
                    <Item onClick={onDelete}>
                      <ItemMedia>
                        <Trash2Icon className="size-4 text-destructive" />
                      </ItemMedia>

                      <ItemContent>
                        <ItemTitle className="text-destructive">{t('Delete')}</ItemTitle>
                      </ItemContent>
                    </Item>
                  </PopoverClose>
                </PopoverContent>
              </Popover>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-muted-foreground">
            <div className="flex items-center gap-1">
              <ClockIcon className="size-3 shrink-0" />
              <span className="text-xs">{formatTimeFromDate(event.startAt)}</span>
            </div>

            {event.address && (
              <div className="flex items-center gap-1 min-w-0">
                <MapPinIcon className="size-3 shrink-0" />
                <span className="text-xs truncate">{event.address}</span>
              </div>
            )}
          </div>

          {event.description && (
            <p className="text-xs text-muted-foreground leading-relaxed break-words">{event.description}</p>
          )}

          {itemParticipants.length > 0 && (
            <div className="flex -space-x-2 pt-1">
              {itemParticipants.map(p => (
                <Avatar key={p.userId} className="size-6 text-xs">
                  <AvatarImage src={resolveMediaUrl(p.avatar.url)} alt={p.avatar.initials} />
                  <AvatarFallback style={{ backgroundColor: p.avatar.color }}>{p.avatar.initials}</AvatarFallback>
                </Avatar>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

const ManageParticipantsDrawer = ({
  event,
  onClose,
  participants,
  onAdd,
  onRemove,
}: {
  event: Event | null
  onClose: () => void
  participants: ParticipantSummary[]
  onAdd: (eventId: string, userIds: string[]) => void
  onRemove: (eventId: string, userId: string) => void
}) => {
  const { t } = useTranslation()
  const [selectedToAdd, setSelectedToAdd] = useState<string[]>([])

  if (!event) {
    return null
  }

  const currentParticipantIds = event.participantIds
  const availableToAdd = participants.filter(p => !currentParticipantIds.includes(p.userId))
  const currentParticipants = participants.filter(p => currentParticipantIds.includes(p.userId))

  const handleToggleToAdd = (userId: string) => {
    setSelectedToAdd(prev => (prev.includes(userId) ? prev.filter(id => id !== userId) : [...prev, userId]))
  }

  const handleConfirmAdd = () => {
    if (selectedToAdd.length > 0) {
      onAdd(event.id, selectedToAdd)
      setSelectedToAdd([])
    }
  }

  return (
    <Drawer
      open={!!event}
      onOpenChange={open => {
        if (!open) {
          setSelectedToAdd([])
          onClose()
        }
      }}
    >
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>{t('Participants')}</DrawerTitle>
        </DrawerHeader>

        <div className="flex flex-col flex-1 overflow-y-auto px-4 pb-4 gap-4">
          {currentParticipants.length > 0 && (
            <div className="flex flex-col gap-1">
              <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-1">
                {t('In this event')}
              </span>

              {currentParticipants.map(p => (
                <div key={p.userId} className="flex items-center gap-3 px-3 py-2 rounded-lg">
                  <Avatar className="size-7 text-xs">
                    <AvatarImage src={resolveMediaUrl(p.avatar.url)} alt={p.avatar.initials} />
                    <AvatarFallback style={{ backgroundColor: p.avatar.color }}>{p.avatar.initials}</AvatarFallback>
                  </Avatar>

                  <span className="flex-1 text-sm">{p.name}</span>

                  <button
                    type="button"
                    className="p-1 rounded hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors"
                    onClick={() => onRemove(event.id, p.userId)}
                  >
                    <XIcon className="size-4" />
                  </button>
                </div>
              ))}
            </div>
          )}

          {availableToAdd.length > 0 && (
            <div className="flex flex-col gap-1">
              <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-1">
                {t('Add participants')}
              </span>

              {availableToAdd.map(p => {
                const isSelected = selectedToAdd.includes(p.userId)

                return (
                  <button
                    key={p.userId}
                    type="button"
                    className={cn(
                      'flex items-center gap-3 px-3 py-2 rounded-lg transition-colors',
                      isSelected ? 'bg-primary/10' : 'hover:bg-accent',
                    )}
                    onClick={() => handleToggleToAdd(p.userId)}
                  >
                    <Avatar className="size-7 text-xs">
                      <AvatarImage src={resolveMediaUrl(p.avatar.url)} alt={p.avatar.initials} />
                      <AvatarFallback style={{ backgroundColor: p.avatar.color }}>{p.avatar.initials}</AvatarFallback>
                    </Avatar>

                    <span className="flex-1 text-sm text-left">{p.name}</span>

                    {isSelected && <CheckIcon className="size-4 text-primary" />}
                  </button>
                )
              })}
            </div>
          )}

          {currentParticipants.length === 0 && availableToAdd.length === 0 && (
            <p className="text-sm text-muted-foreground text-center py-4">{t('No participants in this trip yet.')}</p>
          )}
        </div>

        <DrawerFooter>
          {selectedToAdd.length > 0 && (
            <Button className="w-full" onClick={handleConfirmAdd}>
              {t('Add')} ({selectedToAdd.length})
            </Button>
          )}

          <DrawerClose asChild>
            <Button type="button" variant="outline" className="w-full">
              {t('Close')}
            </Button>
          </DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  )
}

const EventsPageLoading = ({ navigate }: { navigate: ReturnType<typeof useEventsPageModel>['navigate'] }) => {
  const { t } = useTranslation()

  return (
    <div className="w-full h-full flex flex-col items-center overflow-y-hidden">
      <header className="h-16 px-4 py-2 w-full flex items-center justify-between border-b border-border shrink-0">
        <div className="flex items-center gap-1">
          <button type="button" onClick={() => navigate({ to: '..' })}>
            <ArrowLeftIcon className="size-6" />
          </button>

          <h1 className="text-xl font-semibold">{t('Event')}</h1>
        </div>
      </header>

      <main className="w-full flex-1 overflow-y-auto">
        <div className="px-4 py-4 flex flex-col gap-6">
          {Array.from({ length: 3 }, (_, i) => (
            <div key={i.toString()} className="flex flex-col gap-3">
              <Skeleton className="h-7 w-36 rounded-full" />

              <div className="flex flex-col gap-3">
                {Array.from({ length: 2 }, (_, j) => (
                  <Skeleton key={j.toString()} className="h-28 w-full rounded-2xl" />
                ))}
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  )
}

import { Link } from '@tanstack/react-router'
import { CalendarDaysIcon, LogInIcon, LogOutIcon, MapPinIcon, PencilIcon, RadioIcon, Trash2Icon } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { AppAvatar } from '@/components/avatar'
import { PageHeader } from '@/components/page-header'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Spinner } from '@/components/ui/spinner'
import { useFormatCurrency } from '@/hooks/helpers/use-format-currency'
import { useFormatDate } from '@/hooks/helpers/use-format-date'
import { cn } from '@/lib/utils'
import { getEventTypeLabel, isKnownEventType } from '@/types/event-types'
import { CATEGORY_ICONS, DEFAULT_CATEGORY_ICON } from '@/utils/expense-category-icons'
import type { useEventDetailPageModel } from './page-model'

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

const sectionLabelClassName = 'text-base text-foreground font-medium'

export const EventDetailPageView = ({
  event,
  expenses,
  participants,
  canManage,
  isCurrentUserParticipant,
  isLoading,
  deleteEvent,
  isDeleting,
  joinEvent,
  leaveEvent,
  isJoiningEvent,
  isLeavingEvent,
}: ReturnType<typeof useEventDetailPageModel>) => {
  const { t } = useTranslation()
  const { formatDate } = useFormatDate()
  const formatCurrency = useFormatCurrency()

  if (isLoading || !event) {
    return (
      <div className="w-full h-full flex flex-col">
        <PageHeader title={t('Event details')} />
        <div className="flex-1 flex items-center justify-center">
          <Spinner className="size-6" />
        </div>
      </div>
    )
  }

  const isPast = event.status === 'past'
  const isOngoing = event.status === 'ongoing'
  const isSelfActionPending = isJoiningEvent || isLeavingEvent

  const cost = costConfig?.[event.metadata?.avgCost]

  const rawEventType = event.metadata?.activityType
  const eventTypeLabel = rawEventType
    ? isKnownEventType(rawEventType)
      ? t(getEventTypeLabel(rawEventType))
      : rawEventType
    : null

  const eventParticipants = participants.filter(p => event.participantsIds.includes(p.userId))

  return (
    <div className="w-full h-full flex flex-col items-center overflow-y-hidden">
      <PageHeader title={t('Event')} />

      <main className="w-full max-w-4xl flex-1 overflow-y-auto">
        <div className="px-4 py-4 flex flex-col gap-5">
          <div className="flex flex-col gap-3 overflow-hidden">
            {/* TITULO */}
            <h2 className="max-w-full text-xl font-semibold leading-snug wrap-break-word">{event.name}</h2>

            {/* DATA HORA */}
            <div className="flex min-w-0 items-start gap-2">
              <CalendarDaysIcon className="size-5 shrink-0" />

              <span className="text-sm wrap-break-word">
                {formatDate(event.startAt, 'PPP')} &middot; {formatDate(event.startAt, 'p')}
                {event.endAt && ` - ${formatDate(event.endAt, 'p')}`}
              </span>
            </div>

            {/* ENDERECO */}
            {event.address && (
              <div className="flex min-w-0 items-start gap-2">
                <MapPinIcon className="size-5 shrink-0" />

                <span className="text-sm wrap-break-word">{event.address}</span>
              </div>
            )}

            <div className="w-full grid grid-cols-2 gap-4">
              {!isPast && isCurrentUserParticipant && (
                <Button
                  type="button"
                  variant="secondary"
                  className="flex-1"
                  disabled={isSelfActionPending}
                  onClick={() => leaveEvent()}
                >
                  <LogOutIcon className="size-5 shrink-0" />
                  {t('Leave event')}
                </Button>
              )}

              {!isPast && !isCurrentUserParticipant && (
                <Button
                  type="button"
                  variant="default"
                  className="flex-1"
                  disabled={isSelfActionPending}
                  onClick={() => joinEvent()}
                >
                  <LogInIcon className="size-5 shrink-0" />
                  {t('Join event')}
                </Button>
              )}
            </div>

            {(isOngoing || isPast || eventTypeLabel || cost) && (
              <div className="flex max-w-full flex-wrap items-center justify-center gap-2">
                {isOngoing && (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full bg-primary/15 text-primary">
                    <RadioIcon className="size-4 shrink-0" />
                    {t('Happening now')}
                  </span>
                )}

                {isPast && (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full bg-muted text-muted-foreground">
                    {t('Past')}
                  </span>
                )}

                {eventTypeLabel && (
                  <Badge variant="outline" className="max-w-max truncate">
                    {eventTypeLabel}
                  </Badge>
                )}

                {cost && (
                  <span className={cn('text-xs font-medium px-2 py-0.5 rounded-full', cost.className)}>
                    {cost.label}
                  </span>
                )}
              </div>
            )}
          </div>

          {/* <Separator /> */}

          {event.description && (
            <div className="flex flex-col gap-1">
              <span className={sectionLabelClassName}>{t('Description')}</span>
              <p className="text-sm leading-relaxed wrap-break-word">{event.description}</p>
            </div>
          )}

          {eventParticipants.length > 0 && (
            <div className="flex flex-col gap-2">
              <span className={sectionLabelClassName}>
                {t('Participants')} ({eventParticipants.length})
              </span>

              <div className="flex flex-col gap-1">
                {eventParticipants.map(p => (
                  <div key={p.userId} className="flex items-center justify-between gap-4 py-1">
                    <div className="flex min-w-0 items-center gap-2">
                      <AppAvatar avatar={p.avatar} size="sm" alt={p.name} className="shrink-0" />
                      <span className="truncate text-sm">{p.name}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {expenses.length > 0 && (
            <div className="flex flex-col gap-2">
              <span className={sectionLabelClassName}>
                {t('Expenses')} ({expenses.length})
              </span>

              <div className="flex flex-col gap-2">
                {expenses.map(expense => {
                  const categoryConfig = CATEGORY_ICONS[expense.category]
                  const CategoryIcon = categoryConfig?.icon ?? DEFAULT_CATEGORY_ICON

                  return (
                    <div key={expense.id} className="flex items-center justify-between gap-4 py-1">
                      <div className="flex min-w-0 items-center gap-2">
                        <div className="flex size-7 shrink-0 items-center justify-center rounded-full bg-secondary">
                          <CategoryIcon className="size-4 text-primary" />
                        </div>

                        <div className="flex min-w-0 flex-col">
                          <span className="truncate text-sm font-medium">{expense.title}</span>
                          <span className="truncate text-xs text-muted-foreground">
                            {t(categoryConfig?.label ?? expense.category)}
                          </span>
                        </div>
                      </div>

                      <span className="shrink-0 text-sm font-semibold">
                        {formatCurrency(expense.totalAmount, expense.currency)}
                      </span>
                    </div>
                  )
                })}
              </div>
            </div>
          )}
        </div>

        {canManage && (
          <>
            <Link
              to="/trips/$tripId/events/$eventId/edit"
              from="/trips/$tripId/events/$eventId"
              className="fixed bottom-22 right-5"
            >
              <Button
                type="button"
                variant="secondary"
                size="icon-xl"
                className="shrink-0 shadow-xl"
                data-testid="plan-trip-button"
              >
                <PencilIcon className="shrink-0" />
              </Button>
            </Link>

            <Dialog>
              <DialogTrigger asChild>
                <Button
                  type="button"
                  variant="destructive"
                  size="icon-xl"
                  className="fixed bottom-5 right-5 shrink-0 shadow-xl"
                  disabled={isDeleting}
                  data-testid="plan-trip-button"
                >
                  <Trash2Icon className="shrink-0" />
                </Button>
              </DialogTrigger>

              <DialogContent showCloseButton={false}>
                <DialogHeader>
                  <DialogTitle>{t('Delete event')}</DialogTitle>
                </DialogHeader>

                <DialogDescription>{t('Are you sure you want to delete this event?')}</DialogDescription>

                <DialogFooter>
                  <Button variant="destructive" onClick={() => deleteEvent()} disabled={isDeleting}>
                    {t('Delete')}
                  </Button>

                  <DialogClose asChild>
                    <Button variant="outline" disabled={isDeleting}>
                      {t('Cancel')}
                    </Button>
                  </DialogClose>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </>
        )}
      </main>
    </div>
  )
}

import {
  CalendarDaysIcon,
  LoaderCircleIcon,
  LogOutIcon,
  MapPinIcon,
  PencilIcon,
  RadioIcon,
  Trash2Icon,
  UserPlusIcon,
} from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { AppAvatar } from '@/components/avatar'
import { PageHeader } from '@/components/page-header'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Spinner } from '@/components/ui/spinner'
import { useFormatCurrency } from '@/hooks/helpers/use-format-currency'
import { useFormatDate } from '@/hooks/helpers/use-format-date'
import { CATEGORY_ICONS, DEFAULT_CATEGORY_ICON } from '@/lib/expense-categories'
import { cn } from '@/lib/utils'
import { getEventTypeLabel, isKnownEventType } from '@/types/event-types'
import { EventFormDrawer } from '../events/_components/event-form-drawer'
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

export const EventDetailPageView = ({
  event,
  expenses,
  participants,
  canManage,
  isCurrentUserParticipant,
  isLoading,
  tripStartAt,
  tripEndAt,
  form,
  isEditDrawerOpen,
  setIsEditDrawerOpen,
  openEditDrawer,
  handleEditSubmit,
  isUpdating,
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
    <div className="w-full h-full flex flex-col">
      <PageHeader title={t('Event details')} />

      <main className="flex-1 overflow-y-auto">
        <div className="px-4 py-4 flex flex-col gap-5">
          <div className="flex flex-col gap-2">
            <h2 className="text-xl font-semibold leading-snug wrap-break-word">{event.name}</h2>

            {(isOngoing || isPast || eventTypeLabel || cost) && (
              <div className="flex flex-wrap items-center gap-2">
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

          <div className="flex items-start gap-2 text-sm">
            <CalendarDaysIcon className="size-4 shrink-0 mt-0.5 text-muted-foreground" />
            <span>
              {formatDate(event.startAt, 'PPP')} · {formatDate(event.startAt, 'p')}
              {event.endAt && ` – ${formatDate(event.endAt, 'p')}`}
            </span>
          </div>

          {event.address && (
            <div className="flex items-start gap-2 text-sm">
              <MapPinIcon className="size-4 shrink-0 mt-0.5 text-muted-foreground" />
              <span className="wrap-break-word">{event.address}</span>
            </div>
          )}

          {event.description && (
            <div className="flex flex-col gap-1">
              <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                {t('Description')}
              </span>
              <p className="text-sm leading-relaxed wrap-break-word">{event.description}</p>
            </div>
          )}

          {eventParticipants.length > 0 && (
            <div className="flex flex-col gap-2">
              <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                {t('Participants')} ({eventParticipants.length})
              </span>

              <div className="flex flex-col gap-1">
                {eventParticipants.map(p => (
                  <div key={p.userId} className="flex items-center gap-3 py-1">
                    <AppAvatar avatar={p.avatar} size="md" />
                    <span className="text-sm">{p.name}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {expenses.length > 0 && (
            <div className="flex flex-col gap-2">
              <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                {t('Linked expenses')} ({expenses.length})
              </span>

              <div className="flex flex-col gap-2">
                {expenses.map(expense => {
                  const categoryConfig = CATEGORY_ICONS[expense.category]
                  const CategoryIcon = categoryConfig?.icon ?? DEFAULT_CATEGORY_ICON

                  return (
                    <div
                      key={expense.id}
                      className="flex items-center gap-3 rounded-lg border border-border/50 bg-card/50 px-3 py-2"
                    >
                      <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-muted">
                        <CategoryIcon className="size-4 text-muted-foreground" />
                      </div>

                      <div className="flex min-w-0 flex-1 flex-col">
                        <span className="truncate text-sm font-medium">{expense.title}</span>
                        <span className="truncate text-xs text-muted-foreground">
                          {t(categoryConfig?.label ?? expense.category)}
                        </span>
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
      </main>

      <section className="w-full p-4 flex flex-col gap-2 border-t border-border">
        {!isPast &&
          (isCurrentUserParticipant ? (
            <Button
              type="button"
              variant="outline"
              className="w-full text-destructive hover:text-destructive hover:bg-destructive/10"
              disabled={isSelfActionPending}
              onClick={() => leaveEvent()}
            >
              {isLeavingEvent ? (
                <LoaderCircleIcon className="size-4 animate-spin" />
              ) : (
                <LogOutIcon className="size-4" />
              )}
              {t('Leave event')}
            </Button>
          ) : (
            <Button type="button" className="w-full" disabled={isSelfActionPending} onClick={() => joinEvent()}>
              {isJoiningEvent ? (
                <LoaderCircleIcon className="size-4 animate-spin" />
              ) : (
                <UserPlusIcon className="size-4" />
              )}
              {t('Join event')}
            </Button>
          ))}

        {canManage && (
          <div className="flex gap-2">
            <Button type="button" variant="outline" className="flex-1" onClick={openEditDrawer}>
              <PencilIcon className="size-4" />
              {t('Edit')}
            </Button>

            <Button
              type="button"
              variant="outline"
              className="flex-1 text-destructive hover:text-destructive hover:bg-destructive/10"
              disabled={isDeleting}
              onClick={() => deleteEvent()}
            >
              {isDeleting ? <LoaderCircleIcon className="size-4 animate-spin" /> : <Trash2Icon className="size-4" />}
              {t('Delete')}
            </Button>
          </div>
        )}
      </section>

      <EventFormDrawer
        isOpen={isEditDrawerOpen}
        onOpenChange={setIsEditDrawerOpen}
        form={form}
        onSubmit={handleEditSubmit}
        isSubmitting={isUpdating}
        isEditing
        participants={participants}
        tripStartAt={tripStartAt}
        tripEndAt={tripEndAt}
      />
    </div>
  )
}

import { Link } from '@tanstack/react-router'
import { PencilIcon, Trash2Icon } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { PageHeader } from '@/components/page-header'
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
import { getEventTypeLabel, isKnownEventType } from '@/types/event-types'
import { EventExpensesCard } from './_components/event-expenses-card'
import { EventHeroCard } from './_components/event-hero-card'
import { EventMetadataCard } from './_components/event-metadata-card'
import { EventParticipantsCard } from './_components/event-participants-card'
import type { useEventDetailPageModel } from './page-model'

export const EventDetailPageView = ({
  event,
  eventExpenses,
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
  isParticipantsExpanded,
  setIsParticipantsExpanded,
  isExpensesExpanded,
  setIsExpensesExpanded,
  totalExpenses,
}: ReturnType<typeof useEventDetailPageModel>) => {
  const { t } = useTranslation()

  if (isLoading || !event) {
    return (
      <div className="w-full h-full flex flex-col">
        <PageHeader title={t('Event details')} />
        <div className="flex-1 flex items-center justify-center">
          <Spinner data-testid="loading-spinner" className="size-6" />
        </div>
      </div>
    )
  }

  const isPast = event.status === 'past'
  const isOngoing = event.status === 'ongoing'
  const isSelfActionPending = isJoiningEvent || isLeavingEvent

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

      <main className="w-full max-w-4xl flex-1 overflow-y-auto p-4 flex flex-col gap-4 scrollbar-hidden">
        <EventHeroCard
          event={event}
          isSelfActionPending={isSelfActionPending}
          isCurrentUserParticipant={isCurrentUserParticipant}
          onJoin={() => joinEvent()}
          onLeave={() => leaveEvent()}
        />

        <EventMetadataCard
          isOngoing={isOngoing}
          isPast={isPast}
          eventTypeLabel={eventTypeLabel}
          avgCost={event.metadata?.avgCost}
        />

        {eventParticipants.length > 0 && (
          <EventParticipantsCard
            participants={eventParticipants}
            isExpanded={isParticipantsExpanded}
            onToggle={() => setIsParticipantsExpanded(prev => !prev)}
          />
        )}

        <EventExpensesCard
          expenses={eventExpenses}
          isExpanded={isExpensesExpanded}
          onToggle={() => setIsExpensesExpanded(prev => !prev)}
          totalExpenses={totalExpenses}
        />

        {canManage && (
          <div className="min-h-34">
            <Link
              to="/trips/$tripId/events/$eventId/edit"
              from="/trips/$tripId/events/$eventId"
              className="fixed bottom-22 right-5"
            >
              <Button
                data-testid="edit-event-button"
                type="button"
                variant="secondary"
                size="icon-xl"
                className="shrink-0 shadow-xl"
              >
                <PencilIcon className="shrink-0" />
              </Button>
            </Link>

            <Dialog>
              <DialogTrigger asChild>
                <Button
                  data-testid="delete-event-button"
                  type="button"
                  variant="destructive"
                  size="icon-xl"
                  className="fixed bottom-5 right-5 shrink-0 shadow-xl"
                  disabled={isDeleting}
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
                  <Button
                    data-testid="confirm-delete-button"
                    variant="destructive"
                    onClick={() => deleteEvent()}
                    disabled={isDeleting}
                  >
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
          </div>
        )}
      </main>
    </div>
  )
}

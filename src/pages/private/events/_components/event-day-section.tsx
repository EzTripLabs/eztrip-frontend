import { CalendarDaysIcon } from 'lucide-react'
import { useFormatDate } from '@/hooks/helpers/use-format-date'
import { cn } from '@/lib/utils'
import type { EventSummary, EventsGroupedByDate } from '@/types/event-types'
import type { ParticipantSummary } from '@/types/participant-types'
import { EventCard } from './event-card'

type EventDaySectionProps = {
  day: EventsGroupedByDate
  participants: ParticipantSummary[]
  canManageEvent: (eventOwnerId?: string) => boolean
  onSelect: (event: EventSummary) => void
  onEdit: (event: EventSummary) => void
  onDelete: (eventId: string) => void
  onManageParticipants: (event: EventSummary) => void
  currentUserId: string | undefined
  onJoin: (eventId: string) => void
  onLeave: (eventId: string) => void
  isJoiningEvent: boolean
  isLeavingEvent: boolean
}

export const EventDaySection = ({
  day,
  participants,
  canManageEvent,
  onSelect,
  onEdit,
  onDelete,
  onManageParticipants,
  currentUserId,
  onJoin,
  onLeave,
  isJoiningEvent,
  isLeavingEvent,
}: EventDaySectionProps) => {
  const { formatDate } = useFormatDate()

  const isAllPast = day.events.every(event => event.status === 'past')

  return (
    <section className="flex flex-col gap-3">
      <div className="flex items-center gap-2">
        <div
          className={cn(
            'flex items-center gap-1.5 px-3 py-1.5 rounded-full',
            isAllPast ? 'bg-muted text-muted-foreground' : 'bg-primary/10 text-primary',
          )}
        >
          <CalendarDaysIcon className="size-3.5 shrink-0" />

          <span className="text-xs font-semibold">{formatDate(day.date, 'P')}</span>
        </div>

        <div className="flex-1 h-px bg-border" />
      </div>

      <div className="flex flex-col gap-3">
        {day.events.map((event, index) => {
          const isCurrentUserParticipant = !!currentUserId && event.participantsIds.includes(currentUserId)
          return (
            <EventCard
              key={event.id}
              event={event}
              status={event.status}
              index={index}
              participants={participants}
              canManage={canManageEvent(event.createdBy)}
              onSelect={() => onSelect(event)}
              onEdit={() => onEdit(event)}
              onDelete={() => onDelete(event.id)}
              onManageParticipants={() => onManageParticipants(event)}
              isCurrentUserParticipant={isCurrentUserParticipant}
              onJoin={() => onJoin(event.id)}
              onLeave={() => onLeave(event.id)}
              isJoiningEvent={isJoiningEvent}
              isLeavingEvent={isLeavingEvent}
            />
          )
        })}
      </div>
    </section>
  )
}

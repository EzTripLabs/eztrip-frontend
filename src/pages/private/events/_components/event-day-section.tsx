import { CalendarDaysIcon } from 'lucide-react'
import { useFormatDate } from '@/hooks/helpers/use-format-date'
import type { EventSummary, EventsGroupedByDate } from '@/types/event-types'
import type { ParticipantSummary } from '@/types/participant-types'
import { EventCard } from './event-card'

type EventDaySectionProps = {
  day: EventsGroupedByDate
  participants: ParticipantSummary[]
  canManageEvent: (eventOwnerId?: string) => boolean
  onEdit: (event: EventSummary) => void
  onDelete: (eventId: string) => void
  onManageParticipants: (event: EventSummary) => void
}

export const EventDaySection = ({
  day,
  participants,
  canManageEvent,
  onEdit,
  onDelete,
  onManageParticipants,
}: EventDaySectionProps) => {
  const { formatDate } = useFormatDate()

  return (
    <section className="flex flex-col gap-3">
      <div className="flex items-center gap-2">
        <div className="flex items-center gap-1.5 bg-primary/10 text-primary px-3 py-1.5 rounded-full">
          <CalendarDaysIcon className="size-3.5 shrink-0" />

          <span className="text-xs font-semibold">{formatDate(day.date, 'P')}</span>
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
            canManage={canManageEvent(event.createdBy)}
            onEdit={() => onEdit(event)}
            onDelete={() => onDelete(event.id)}
            onManageParticipants={() => onManageParticipants(event)}
          />
        ))}
      </div>
    </section>
  )
}

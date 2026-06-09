import { CalendarDaysIcon } from 'lucide-react'
import { Separator } from '@/components/ui/separator'
import { useFormatDate } from '@/hooks/helpers/use-format-date'
import { cn } from '@/lib/utils'
import type { EventsGroupedByDate } from '@/types/event-types'
import type { ParticipantSummary } from '@/types/participant-types'
import { EventCard } from './event-card'

type EventDaySectionProps = {
  day: EventsGroupedByDate
  participants: ParticipantSummary[]
}

export const EventDaySection = ({ day, participants }: EventDaySectionProps) => {
  const { formatDate } = useFormatDate()

  const isAllPast = day.events.every(event => event.status === 'past')

  return (
    <section className="flex flex-col">
      <div className="flex items-center">
        <div
          className={cn(
            'flex items-center gap-1.5 px-3 py-1.5 rounded-full',
            isAllPast ? 'bg-muted text-muted-foreground' : 'bg-primary/10 text-primary',
          )}
        >
          <CalendarDaysIcon className="size-5 shrink-0" />

          <span className="text-sm font-semibold capitalize">{formatDate(day.date, 'EEE, P')}</span>
        </div>

        <div className="flex-1 h-px bg-border" />
      </div>

      <div className="flex flex-col">
        {day.events.map((event, index) => {
          const isPast = event.status === 'past'
          const isLast = day.events.length - 1 === index

          return (
            <div key={event.id} className="relative flex gap-3">
              <div className="grid grid-rows-[12px_auto_1fr] items-center justify-items-center">
                <Separator orientation="vertical" />

                <div
                  className={cn(
                    'size-7 rounded-full flex items-center justify-center shrink-0',
                    isPast ? 'bg-muted' : 'bg-primary',
                  )}
                >
                  <span
                    className={cn('text-xs font-bold', isPast ? 'text-muted-foreground' : 'text-primary-foreground')}
                  >
                    {index + 1}
                  </span>
                </div>

                <Separator orientation="vertical" />
              </div>

              <div className={cn('flex-1 min-w-0 pt-3', isLast && 'pb-3')}>
                <EventCard event={event} status={event.status} index={index} participants={participants} />
              </div>
            </div>
          )
        })}
        {/* {day.events.map((event, index) => (
          <EventCard key={event.id} event={event} status={event.status} index={index} participants={participants} />
        ))} */}
      </div>
    </section>
  )
}

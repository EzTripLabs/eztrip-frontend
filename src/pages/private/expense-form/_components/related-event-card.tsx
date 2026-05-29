import { CalendarDaysIcon, CalendarHeartIcon, ClockIcon } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { AppAvatar } from '@/components/avatar'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { useFormatDate } from '@/hooks/helpers/use-format-date'
import type { EventSummary } from '@/types/event-types'
import type { ParticipantSummary } from '@/types/participant-types'

type RelatedEventCardProps = {
  eventSummary: EventSummary
  onSelect?: () => void
  eventParticipants: ParticipantSummary[]
}

export const RelatedEventCard = ({ eventSummary, eventParticipants, onSelect }: RelatedEventCardProps) => {
  const { t } = useTranslation()
  const { formatDate } = useFormatDate()

  const visibleParticipants = eventParticipants.slice(0, 5)

  const remainingCount = eventParticipants.length - visibleParticipants.length

  return (
    <button
      type="button"
      className="w-full p-3 flex flex-col gap-2 rounded-md border border-border bg-card text-left hover:bg-accent/50"
      onClick={onSelect}
    >
      <div className="grid grid-cols-[20px_1fr] items-center gap-2 min-w-0">
        <CalendarHeartIcon className="size-5 shrink-0" />

        <p className="text-sm truncate">{eventSummary.name}</p>
      </div>

      <div className="flex items-center gap-3 text-xs text-muted-foreground">
        <div className="flex items-center gap-1">
          <CalendarDaysIcon className="size-4 shrink-0" />

          <span>{formatDate(new Date(eventSummary.startAt), t('eventDateFormat'))}</span>
        </div>

        <div className="flex items-center gap-1">
          <ClockIcon className="size-4 shrink-0" />

          <span>{formatDate(new Date(eventSummary.startAt), 'HH:mm')}</span>
        </div>
      </div>

      {eventParticipants.length > 0 && (
        <div className="flex -space-x-2">
          {visibleParticipants.map(p => (
            <AppAvatar key={p.userId} avatar={p.avatar} size="xs" />
          ))}

          {remainingCount > 0 && (
            <Avatar className="size-6 text-xs">
              <AvatarFallback className="bg-muted text-muted-foreground">+{remainingCount}</AvatarFallback>
            </Avatar>
          )}
        </div>
      )}
    </button>
  )
}

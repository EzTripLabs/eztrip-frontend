import { CalendarDaysIcon, LogInIcon, LogOutIcon, MapPinIcon } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import { useFormatDate } from '@/hooks/helpers/use-format-date'
import type { EventWithStatus } from '@/types/event-types'

type EventHeroCardProps = {
  event: EventWithStatus
  isSelfActionPending: boolean
  isCurrentUserParticipant: boolean
  onJoin: () => void
  onLeave: () => void
}

export const EventHeroCard = ({
  event,
  isSelfActionPending,
  isCurrentUserParticipant,
  onJoin,
  onLeave,
}: EventHeroCardProps) => {
  const { t } = useTranslation()
  const { formatDate } = useFormatDate()
  const isPast = event.status === 'past'

  return (
    <section data-testid="event-hero-card" className="bg-card rounded-lg border p-4 shadow-sm flex flex-col gap-3">
      <h2 className="text-xl font-semibold leading-snug wrap-break-word">{event.name}</h2>

      {event.description && (
        <p className="text-sm leading-relaxed wrap-break-word text-muted-foreground line-clamp-6">
          {event.description}
        </p>
      )}

      <div className="flex items-start gap-2">
        <CalendarDaysIcon className="size-5 shrink-0 mt-0.5 text-muted-foreground" />
        <span className="text-sm wrap-break-word">
          {formatDate(event.startAt, 'PPP')} &middot; {formatDate(event.startAt, 'p')}
          {event.endAt && ` - ${formatDate(event.endAt, 'p')}`}
        </span>
      </div>

      {event.address && (
        <div className="flex items-start gap-2">
          <MapPinIcon className="size-5 shrink-0 mt-0.5 text-muted-foreground" />
          <span className="text-sm wrap-break-word">{event.address}</span>
        </div>
      )}

      {!isPast && (
        <div className="flex justify-end pt-1">
          {isCurrentUserParticipant ? (
            <Button
              data-testid="event-leave-button"
              variant="outline"
              size="sm"
              disabled={isSelfActionPending}
              onClick={() => onLeave()}
            >
              <LogOutIcon className="size-4" />
              {t('Leave event')}
            </Button>
          ) : (
            <Button
              data-testid="event-join-button"
              variant="outline"
              size="sm"
              disabled={isSelfActionPending}
              onClick={() => onJoin()}
            >
              <LogInIcon className="size-4" />
              {t('Join event')}
            </Button>
          )}
        </div>
      )}
    </section>
  )
}

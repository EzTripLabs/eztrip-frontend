import { Link } from '@tanstack/react-router'
import { CheckCircle2Icon, ChevronRightIcon, ClockIcon, MapPinIcon, RadioIcon } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { AppAvatar } from '@/components/avatar'
import { Badge } from '@/components/ui/badge'
import { useFormatDate } from '@/hooks/helpers/use-format-date'
import { cn } from '@/lib/utils'
import { type EventStatus, type EventSummary, getEventTypeLabel, isKnownEventType } from '@/types/event-types'
import type { ParticipantSummary } from '@/types/participant-types'

type EventCardProps = {
  event: EventSummary
  status: EventStatus
  index: number
  participants: ParticipantSummary[]
}

const statusBadgeConfig: Record<
  EventStatus,
  { label: string; icon: typeof CheckCircle2Icon; className: string } | null
> = {
  past: {
    label: 'Past',
    icon: CheckCircle2Icon,
    className: 'bg-muted text-muted-foreground',
  },
  ongoing: {
    label: 'Happening now',
    icon: RadioIcon,
    className: 'bg-primary/15 text-primary',
  },
  upcoming: null,
}

// Bolha colorida desfocada no canto direito do card (estética glassmorphism).
// past = bubble neutro cinza; ongoing = bubble roxo (destaque); upcoming = bubble azul sutil.
const bubbleColorByStatus: Record<EventStatus, string> = {
  past: 'bg-muted-foreground/20',
  ongoing: 'bg-primary/40',
  upcoming: 'bg-blue-400/30 dark:bg-blue-500/25',
}

export const EventCard = ({ event, status, participants }: EventCardProps) => {
  const { t } = useTranslation()
  const { formatDate } = useFormatDate()
  // metadata.activityType pode ser um slug do catálogo (ex: "gastronomic") ou um texto livre
  // que o usuário escreveu quando escolheu "Outro" (ex: "Picnic at the park").
  // Para slugs conhecidos usamos a tradução; para texto livre usamos o valor literal.
  const rawEventType = event?.metadata?.activityType
  const eventTypeLabel = rawEventType
    ? isKnownEventType(rawEventType)
      ? t(getEventTypeLabel(rawEventType))
      : rawEventType
    : null

  const itemParticipants = participants.filter(p => event.participantsIds.includes(p.userId))

  const isPast = status === 'past'
  const statusBadge = statusBadgeConfig[status]
  const StatusIcon = statusBadge?.icon
  const bubbleColor = bubbleColorByStatus[status]

  return (
    <Link
      to="/trips/$tripId/events/$eventId"
      from="/trips/$tripId/events"
      params={p => ({ ...p, eventId: event.id })}
      resetScroll={false}
      className="relative w-full text-left rounded-2xl p-3 sm:p-4 flex flex-col gap-2 shadow-sm bg-card/80 backdrop-blur-sm overflow-hidden border border-border/50 cursor-pointer transition-shadow hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      {/* Bolha colorida desfocada no canto direito */}
      <div
        className={cn('absolute -right-10 -top-10 size-32 rounded-full blur-3xl pointer-events-none', bubbleColor)}
      />

      {/* Conteúdo do card — z-10 garante que fica acima do bubble */}
      <div className="relative z-10 flex flex-col gap-2">
        <div className="flex items-start justify-between gap-2">
          <h3
            className={cn(
              'text-sm font-semibold leading-snug min-w-0 wrap-break-word flex-1',
              isPast && 'text-muted-foreground',
            )}
          >
            {event.name}
          </h3>

          <ChevronRightIcon className="size-5" />
        </div>

        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-muted-foreground">
          <div className="flex items-center gap-1">
            <ClockIcon className="size-4 shrink-0" />
            <span className="text-sm">{formatDate(event.startAt, 'p')}</span>
          </div>

          {event.address && (
            <div className="flex items-center gap-1 min-w-0">
              <MapPinIcon className="size-4 shrink-0" />
              <span className="text-sm truncate">{event.address}</span>
            </div>
          )}
        </div>

        <div className="w-full grid grid-cols-[minmax(auto,max-content)_auto] gap-2">
          {statusBadge && (
            <span
              className={cn(
                'max-w-max inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full truncate',
                statusBadge.className,
              )}
            >
              {StatusIcon && <StatusIcon className="size-4 shrink-0" />}
              {t(statusBadge.label)}
            </span>
          )}

          {eventTypeLabel && (
            <Badge variant="outline" className="w-full max-w-max inline truncate">
              {eventTypeLabel}
            </Badge>
          )}
        </div>

        {event.description && (
          <p className="text-xs text-muted-foreground leading-relaxed wrap-break-word">{event.description}</p>
        )}

        {itemParticipants.length > 0 && (
          <div className="flex -space-x-2 pt-1">
            {itemParticipants.map(p => (
              <AppAvatar key={p.userId} avatar={p.avatar} size="sm" />
            ))}
          </div>
        )}
      </div>
    </Link>
  )
}

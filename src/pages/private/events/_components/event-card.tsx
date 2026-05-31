import { PopoverClose } from '@radix-ui/react-popover'
import {
  CheckCircle2Icon,
  ClockIcon,
  EllipsisVerticalIcon,
  LoaderCircleIcon,
  LogOutIcon,
  MapPinIcon,
  PencilIcon,
  RadioIcon,
  Trash2Icon,
  UserPlusIcon,
  UsersIcon,
} from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { AppAvatar } from '@/components/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Item, ItemContent, ItemMedia, ItemTitle } from '@/components/ui/item'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { useFormatDate } from '@/hooks/helpers/use-format-date'
import { cn } from '@/lib/utils'
import { type EventStatus, type EventSummary, getEventTypeLabel, isKnownEventType } from '@/types/event-types'
import type { ParticipantSummary } from '@/types/participant-types'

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

type EventCardProps = {
  event: EventSummary
  status: EventStatus
  index: number
  participants: ParticipantSummary[]
  canManage: boolean
  onSelect: () => void
  onEdit: () => void
  onDelete: () => void
  onManageParticipants: () => void
  isCurrentUserParticipant: boolean
  onJoin: () => void
  onLeave: () => void
  isJoiningEvent: boolean
  isLeavingEvent: boolean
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

export const EventCard = ({
  event,
  status,
  index,
  participants,
  canManage,
  onSelect,
  onEdit,
  onDelete,
  onManageParticipants,
  isCurrentUserParticipant,
  onJoin,
  onLeave,
  isJoiningEvent,
  isLeavingEvent,
}: EventCardProps) => {
  const { t } = useTranslation()
  const { formatDate } = useFormatDate()

  const cost = costConfig?.[event?.metadata?.avgCost]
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
  const isSelfActionPending = isJoiningEvent || isLeavingEvent

  const isPast = status === 'past'
  const statusBadge = statusBadgeConfig[status]
  const StatusIcon = statusBadge?.icon
  const bubbleColor = bubbleColorByStatus[status]

  return (
    <div className="relative flex gap-3">
      <div className="flex flex-col items-center shrink-0">
        <div
          className={cn(
            'size-7 rounded-full flex items-center justify-center shrink-0',
            isPast ? 'bg-muted' : 'bg-primary',
          )}
        >
          <span className={cn('text-xs font-bold', isPast ? 'text-muted-foreground' : 'text-primary-foreground')}>
            {index + 1}
          </span>
        </div>

        <div className="w-px flex-1 bg-border mt-1" />
      </div>

      <div className="flex-1 min-w-0 pb-1 mb-2">
        <div
          role="button"
          tabIndex={0}
          onClick={onSelect}
          onKeyDown={e => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault()
              onSelect()
            }
          }}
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

              <div className="flex items-center gap-1 shrink-0">
                {cost && (
                  <span className={cn('text-xs font-medium px-2 py-0.5 rounded-full', cost.className)}>
                    {cost.label}
                  </span>
                )}

                {canManage && (
                  <Popover>
                    <PopoverTrigger asChild>
                      <EllipsisVerticalIcon className="size-5" onClick={e => e.stopPropagation()} />
                    </PopoverTrigger>

                    <PopoverContent
                      side="bottom"
                      align="end"
                      className="z-50 w-auto min-w-36 p-1 bg-secondary border-0"
                    >
                      <PopoverClose asChild>
                        <Item onClick={onEdit}>
                          <ItemMedia>
                            <PencilIcon className="size-5" />
                          </ItemMedia>

                          <ItemContent>
                            <ItemTitle>{t('Edit')}</ItemTitle>
                          </ItemContent>
                        </Item>
                      </PopoverClose>

                      <PopoverClose asChild>
                        <Item onClick={onManageParticipants}>
                          <ItemMedia>
                            <UsersIcon className="size-5" />
                          </ItemMedia>

                          <ItemContent>
                            <ItemTitle>{t('Participants')}</ItemTitle>
                          </ItemContent>
                        </Item>
                      </PopoverClose>

                      <PopoverClose asChild>
                        <Item onClick={onDelete}>
                          <ItemMedia>
                            <Trash2Icon className="size-5 text-destructive" />
                          </ItemMedia>

                          <ItemContent>
                            <ItemTitle className="text-destructive">{t('Delete')}</ItemTitle>
                          </ItemContent>
                        </Item>
                      </PopoverClose>
                    </PopoverContent>
                  </Popover>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-muted-foreground">
              <div className="flex items-center gap-1">
                <ClockIcon className="size-3 shrink-0" />
                <span className="text-xs">{formatDate(event.startAt, 'p')}</span>
              </div>

              {event.address && (
                <div className="flex items-center gap-1 min-w-0">
                  <MapPinIcon className="size-3 shrink-0" />
                  <span className="text-xs truncate">{event.address}</span>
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

            {!isPast && (
              <div className="pt-3 border-t border-border">
                {isCurrentUserParticipant ? (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="w-full text-destructive hover:text-destructive hover:bg-destructive/10"
                    disabled={isSelfActionPending}
                    onClick={e => {
                      e.stopPropagation()
                      onLeave()
                    }}
                  >
                    {isLeavingEvent ? (
                      <LoaderCircleIcon className="size-4 animate-spin" />
                    ) : (
                      <LogOutIcon className="size-4" />
                    )}
                    {t('Leave event')}
                  </Button>
                ) : (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="w-full"
                    disabled={isSelfActionPending}
                    onClick={e => {
                      e.stopPropagation()
                      onJoin()
                    }}
                  >
                    {isJoiningEvent ? (
                      <LoaderCircleIcon className="size-4 animate-spin" />
                    ) : (
                      <UserPlusIcon className="size-4" />
                    )}
                    {t('Join event')}
                  </Button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

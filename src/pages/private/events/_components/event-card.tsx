import { PopoverClose, PopoverContent } from '@radix-ui/react-popover'
import {
  ClockIcon,
  EllipsisVerticalIcon,
  LoaderCircleIcon,
  LogOutIcon,
  MapPinIcon,
  PencilIcon,
  Trash2Icon,
  UserPlusIcon,
  UsersIcon,
} from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Item, ItemContent, ItemMedia, ItemTitle } from '@/components/ui/item'
import { Popover, PopoverTrigger } from '@/components/ui/popover'
import { useFormatDate } from '@/hooks/helpers/use-format-date'
import { cn } from '@/lib/utils'
import type { EventSummary } from '@/types/event-types'
import type { ParticipantSummary } from '@/types/participant-types'
import { resolveMediaUrl } from '@/utils/resolve-media-url'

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
  index: number
  participants: ParticipantSummary[]
  canManage: boolean
  onEdit: () => void
  onDelete: () => void
  onManageParticipants: () => void
  currentUserId: string | undefined
  onJoin: () => void
  onLeave: () => void
  isJoiningEvent: boolean
  isLeavingEvent: boolean
}

export const EventCard = ({
  event,
  index,
  participants,
  canManage,
  onEdit,
  onDelete,
  onManageParticipants,
  currentUserId,
  onJoin,
  onLeave,
  isJoiningEvent,
  isLeavingEvent,
}: EventCardProps) => {
  const { t } = useTranslation()
  const { formatDate } = useFormatDate()

  const cost = costConfig?.[event?.metadata?.avgCost]

  const itemParticipants = participants.filter(p => event.participantsIds.includes(p.userId))
  const isCurrentUserParticipant = !!currentUserId && event.participantsIds.includes(currentUserId)
  const isSelfActionPending = isJoiningEvent || isLeavingEvent

  return (
    <div className="relative flex gap-3">
      <div className="flex flex-col items-center shrink-0">
        <div className="size-7 rounded-full bg-primary flex items-center justify-center shrink-0">
          <span className="text-xs font-bold text-primary-foreground">{index + 1}</span>
        </div>

        <div className="w-px flex-1 bg-border mt-1" />
      </div>

      <div className="flex-1 min-w-0 pb-1 mb-2">
        <div className="w-full bg-card rounded-2xl p-3 sm:p-4 flex flex-col gap-2 shadow-sm">
          <div className="flex items-start justify-between gap-2">
            <h3 className="text-sm font-semibold leading-snug min-w-0 wrap-break-word flex-1">{event.name}</h3>

            <div className="flex items-center gap-1 shrink-0">
              {cost && (
                <span className={cn('text-xs font-medium px-2 py-0.5 rounded-full', cost.className)}>{cost.label}</span>
              )}

              {canManage && (
                <Popover>
                  <PopoverTrigger asChild>
                    <EllipsisVerticalIcon className="size-5" />
                  </PopoverTrigger>

                  <PopoverContent side="bottom" align="end" className="z-100 bg-secondary rounded-md w-auto min-w-36">
                    {canManage && (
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
                    )}

                    {canManage && (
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
                    )}

                    {canManage && (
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
                    )}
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

          {event.description && (
            <p className="text-xs text-muted-foreground leading-relaxed wrap-break-word">{event.description}</p>
          )}

          {itemParticipants.length > 0 && (
            <div className="flex -space-x-2 pt-1">
              {itemParticipants.map(p => (
                <Avatar key={p.userId} className="size-6 text-xs">
                  <AvatarImage src={resolveMediaUrl(p.avatar.url)} alt={p.avatar.initials} />
                  <AvatarFallback style={{ backgroundColor: p.avatar.color }}>{p.avatar.initials}</AvatarFallback>
                </Avatar>
              ))}
            </div>
          )}

          {currentUserId && (
            <div className="pt-1 border-t border-border">
              {isCurrentUserParticipant ? (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="w-full text-destructive hover:text-destructive hover:bg-destructive/10"
                  disabled={isSelfActionPending}
                  onClick={onLeave}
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
                  onClick={onJoin}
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
  )
}

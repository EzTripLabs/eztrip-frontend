import { CalendarDaysIcon, CalendarHeartIcon, ClockIcon, SearchIcon } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { useFormatDate } from '@/hooks/helpers/use-format-date'
import type { EventSummary } from '@/types/event-types'
import type { ParticipantSummary } from '@/types/participant-types'
import { resolveMediaUrl } from '@/utils/resolve-media-url'

type EventPickerDialogProps = {
  isOpen: boolean
  onClose: () => void
  events: EventSummary[]
  participants: ParticipantSummary[]
  search: string
  onSearchChange: (value: string) => void
  onSelectEvent: (event: EventSummary) => void
  isLoading: boolean
}

export const EventPickerDialog = ({
  isOpen,
  onClose,
  events,
  participants,
  search,
  onSearchChange,
  onSelectEvent,
  isLoading,
}: EventPickerDialogProps) => {
  const { t } = useTranslation()
  const { formatDate } = useFormatDate()

  return (
    <Dialog open={isOpen} onOpenChange={open => !open && onClose()}>
      <DialogContent showCloseButton={false}>
        <DialogHeader>
          <DialogTitle>{t('Link event')}</DialogTitle>
        </DialogHeader>

        <p className="text-sm text-muted-foreground">{t('Choose an event to use its participants in this expense.')}</p>

        <div className="relative">
          <Input
            value={search}
            onChange={e => onSearchChange(e.target.value)}
            placeholder={t('Search events...')}
            className="pr-14"
          />
          <div className="pointer-events-none absolute inset-y-0 right-1 flex items-center">
            <div className="flex size-7 items-center justify-center rounded-full bg-primary text-primary-foreground">
              <SearchIcon className="size-4" />
            </div>
          </div>
        </div>

        <div className="max-h-72 overflow-y-auto">
          <div className="flex flex-col gap-2">
            {isLoading ? null : events.length > 0 ? (
              events.map(event => {
                const eventParticipants = participants.filter(p => event.participantsIds.includes(p.userId))
                const visibleParticipants = eventParticipants.slice(0, 5)
                const remainingCount = eventParticipants.length - visibleParticipants.length

                return (
                  <button
                    key={event.id}
                    type="button"
                    className="w-full rounded-md border border-border bg-card px-3 py-3 text-left hover:bg-accent/50"
                    onClick={() => onSelectEvent(event)}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <CalendarHeartIcon className="size-4 shrink-0 text-primary" />
                      <p className="text-sm font-medium truncate">{event.name}</p>
                    </div>
                    <div className="mt-1 flex items-center gap-3 text-xs text-muted-foreground">
                      <div className="flex items-center gap-1">
                        <CalendarDaysIcon className="size-3.5 shrink-0" />
                        <span>{formatDate(new Date(event.startAt), t('eventDateFormat'))}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <ClockIcon className="size-3.5 shrink-0" />
                        <span>{formatDate(new Date(event.startAt), 'HH:mm')}</span>
                      </div>
                    </div>
                    {eventParticipants.length > 0 && (
                      <div className="flex -space-x-2 mt-2">
                        {visibleParticipants.map(p => (
                          <Avatar key={p.userId} className="size-6 text-xs">
                            <AvatarImage src={resolveMediaUrl(p.avatar.url)} alt={p.avatar.initials} />
                            <AvatarFallback style={{ backgroundColor: p.avatar.color }}>
                              {p.avatar.initials}
                            </AvatarFallback>
                          </Avatar>
                        ))}
                        {remainingCount > 0 && (
                          <Avatar className="size-6 text-xs">
                            <AvatarFallback className="bg-muted text-muted-foreground">
                              +{remainingCount}
                            </AvatarFallback>
                          </Avatar>
                        )}
                      </div>
                    )}
                  </button>
                )
              })
            ) : (
              <p className="py-4 text-sm text-center text-muted-foreground">
                {search ? t('No events found') : t('No events registered in this trip yet.')}
              </p>
            )}
          </div>
        </div>

        <DialogFooter>
          <Button type="button" variant="outline" onClick={onClose}>
            {t('Cancel')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

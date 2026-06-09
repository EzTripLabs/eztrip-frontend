import { SearchIcon } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import type { EventSummary } from '@/types/event-types'
import type { ParticipantSummary } from '@/types/participant-types'
import { RelatedEventCard } from './related-event-card'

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

  return (
    <Dialog open={isOpen} onOpenChange={open => !open && onClose()}>
      <DialogContent showCloseButton={false} className="px-4">
        <DialogHeader>
          <DialogTitle>{t('Link event')}</DialogTitle>

          <DialogDescription className="text-sm text-muted-foreground">
            {t('Choose an event to use its participants in this expense.')}
          </DialogDescription>
        </DialogHeader>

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

        <div className="max-h-72 overflow-y-auto scrollbar-hidden rounded-md">
          <div className="flex flex-col gap-2">
            {isLoading ? (
              <div className="flex items-center justify-center py-8">
                <div className="size-6 animate-spin rounded-full border-2 border-muted-foreground border-t-transparent" />
              </div>
            ) : events.length > 0 ? (
              events.map(event => (
                <RelatedEventCard
                  key={event.id}
                  eventSummary={event}
                  eventParticipants={participants.filter(p => event.participantsIds.includes(p.userId))}
                  onSelect={() => onSelectEvent(event)}
                />
              ))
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

import { CheckIcon, XIcon } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Drawer, DrawerClose, DrawerContent, DrawerFooter, DrawerHeader, DrawerTitle } from '@/components/ui/drawer'
import { cn } from '@/lib/utils'
import type { EventSummary } from '@/types/event-types'
import type { ParticipantSummary } from '@/types/participant-types'
import { resolveMediaUrl } from '@/utils/resolve-media-url'

export const EventParticipantsManagerDrawer = ({
  event,
  onClose,
  participants,
  onAdd,
  onRemove,
}: {
  event: EventSummary | null
  onClose: () => void
  participants: ParticipantSummary[]
  onAdd: (eventId: string, userIds: string[]) => void
  onRemove: (eventId: string, userId: string) => void
}) => {
  const { t } = useTranslation()
  const [selectedToAdd, setSelectedToAdd] = useState<string[]>([])

  if (!event) {
    return null
  }

  const currentParticipantIds = event.participantsIds
  const availableToAdd = participants.filter(p => !currentParticipantIds.includes(p.userId))
  const currentParticipants = participants.filter(p => currentParticipantIds.includes(p.userId))

  const handleToggleToAdd = (userId: string) => {
    setSelectedToAdd(prev => (prev.includes(userId) ? prev.filter(id => id !== userId) : [...prev, userId]))
  }

  const handleConfirmAdd = () => {
    if (selectedToAdd.length > 0) {
      onAdd(event.id, selectedToAdd)
      setSelectedToAdd([])
    }
  }

  return (
    <Drawer
      open={!!event}
      onOpenChange={open => {
        if (!open) {
          setSelectedToAdd([])
          onClose()
        }
      }}
    >
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>{t('Participants')}</DrawerTitle>
        </DrawerHeader>

        <div className="flex flex-col flex-1 overflow-y-auto px-4 pb-4 gap-4">
          {currentParticipants.length > 0 && (
            <div className="flex flex-col gap-1">
              <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-1">
                {t('In this event')}
              </span>

              {currentParticipants.map(p => (
                <div key={p.userId} className="flex items-center gap-3 px-3 py-2 rounded-lg">
                  <Avatar className="size-7 text-xs">
                    <AvatarImage src={resolveMediaUrl(p.avatar.url)} alt={p.avatar.initials} />
                    <AvatarFallback style={{ backgroundColor: p.avatar.color }}>{p.avatar.initials}</AvatarFallback>
                  </Avatar>

                  <span className="flex-1 text-sm">{p.name}</span>

                  <button
                    type="button"
                    className="p-1 rounded hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors"
                    onClick={() => onRemove(event.id, p.userId)}
                  >
                    <XIcon className="size-4" />
                  </button>
                </div>
              ))}
            </div>
          )}

          {availableToAdd.length > 0 && (
            <div className="flex flex-col gap-1">
              <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-1">
                {t('Add participants')}
              </span>

              {availableToAdd.map(p => {
                const isSelected = selectedToAdd.includes(p.userId)

                return (
                  <button
                    key={p.userId}
                    type="button"
                    className={cn(
                      'flex items-center gap-3 px-3 py-2 rounded-lg transition-colors',
                      isSelected ? 'bg-primary/10' : 'hover:bg-accent',
                    )}
                    onClick={() => handleToggleToAdd(p.userId)}
                  >
                    <Avatar className="size-7 text-xs">
                      <AvatarImage src={resolveMediaUrl(p.avatar.url)} alt={p.avatar.initials} />
                      <AvatarFallback style={{ backgroundColor: p.avatar.color }}>{p.avatar.initials}</AvatarFallback>
                    </Avatar>

                    <span className="flex-1 text-sm text-left">{p.name}</span>

                    {isSelected && <CheckIcon className="size-4 text-primary" />}
                  </button>
                )
              })}
            </div>
          )}

          {currentParticipants.length === 0 && availableToAdd.length === 0 && (
            <p className="text-sm text-muted-foreground text-center py-4">{t('No participants in this trip yet.')}</p>
          )}
        </div>

        <DrawerFooter>
          {selectedToAdd.length > 0 && (
            <Button className="w-full" onClick={handleConfirmAdd}>
              {t('Add')} ({selectedToAdd.length})
            </Button>
          )}

          <DrawerClose asChild>
            <Button type="button" variant="outline" className="w-full">
              {t('Close')}
            </Button>
          </DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  )
}

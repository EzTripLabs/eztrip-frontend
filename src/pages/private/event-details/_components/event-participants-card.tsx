import { ChevronDownIcon } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { AppAvatar } from '@/components/avatar'
import { cn } from '@/lib/utils'
import type { ParticipantSummary } from '@/types/participant-types'

type EventParticipantsCardProps = {
  participants: ParticipantSummary[]
  isExpanded: boolean
  onToggle: () => void
}

export const EventParticipantsCard = ({ participants, isExpanded, onToggle }: EventParticipantsCardProps) => {
  const { t } = useTranslation()

  return (
    <section data-testid="event-participants-card" className="bg-card rounded-lg border p-4 shadow-sm">
      <button
        data-testid="participants-toggle"
        type="button"
        className="w-full flex items-center justify-between gap-4"
        onClick={onToggle}
      >
        <span className="text-base font-medium">
          {t('Participants')} ({participants.length})
        </span>
        <ChevronDownIcon className={cn('size-5 transition-transform', isExpanded && 'rotate-180')} />
      </button>

      {isExpanded && (
        <div className="flex flex-col gap-1 mt-3">
          {participants.map(p => (
            <div data-testid={`participant-${p.userId}`} key={p.userId} className="flex items-center gap-2 py-1">
              <AppAvatar avatar={p.avatar} size="sm" alt={p.name} className="shrink-0" />
              <span className="truncate text-sm">{p.name}</span>
            </div>
          ))}
        </div>
      )}
    </section>
  )
}

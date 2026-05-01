import type { ParticipantSummary } from '@/types/participant-types'
import { resolveMediaUrl } from '@/utils/resolve-media-url'
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar'
import { Checkbox } from '../ui/checkbox'

type ParticipantToggleProps = {
  participant: ParticipantSummary
  isSelected?: boolean
  isDisabled?: boolean
  onToggle: () => void
  amountPreview?: string | null
}

export const ParticipantToggle = ({
  participant,
  isSelected = false,
  isDisabled = false,
  onToggle,
  amountPreview,
}: ParticipantToggleProps) => {
  return (
    <label
      key={participant.userId}
      htmlFor={participant.userId}
      className="px-3 py-2 grid grid-cols-[20px_36px_1fr_auto] items-center gap-3 rounded-lg border border-border aria-disabled:opacity-50 aria-disabled:pointer-events-auto"
      aria-disabled={isDisabled}
    >
      <Checkbox
        id={participant.userId}
        disabled={isDisabled}
        checked={isSelected}
        onCheckedChange={onToggle}
        data-testid={`participant-checkbox-${participant.userId}`}
      />

      <Avatar className="size-9 text-xs">
        <AvatarImage src={resolveMediaUrl(participant.avatar.url)} alt={participant.name} />
        <AvatarFallback style={{ backgroundColor: participant.avatar.color }}>
          {participant.avatar.initials}
        </AvatarFallback>
      </Avatar>

      <span className="text-sm truncate">{participant.name}</span>

      {amountPreview && (
        <span className="text-sm font-medium text-primary tabular-nums">{amountPreview}</span>
      )}
    </label>
  )
}

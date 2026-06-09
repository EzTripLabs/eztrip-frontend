import type { ReactNode } from 'react'
import { AppAvatar } from '@/components/avatar'
import type { ParticipantSummary } from '@/types/participant-types'
import { Checkbox } from '../ui/checkbox'

type ParticipantToggleProps = {
  participant: ParticipantSummary
  isSelected?: boolean
  isDisabled?: boolean
  onToggle: () => void
  rightContent?: ReactNode
}

export const ParticipantToggle = ({
  participant,
  isSelected = false,
  isDisabled = false,
  onToggle,
  rightContent,
}: ParticipantToggleProps) => {
  return (
    <label
      key={participant.userId}
      htmlFor={participant.userId}
      className="px-3 py-2 grid grid-cols-[24px_36px_1fr_auto] items-center gap-3 rounded-lg border border-border aria-disabled:opacity-50 aria-disabled:pointer-events-auto"
      aria-disabled={isDisabled}
    >
      <Checkbox
        id={participant.userId}
        disabled={isDisabled}
        checked={isSelected}
        onCheckedChange={onToggle}
        className="size-6 shrink-0"
        data-testid={`participant-checkbox-${participant.userId}`}
      />

      <AppAvatar avatar={participant.avatar} size="lg" alt={participant.name} />

      <span className="text-sm truncate">{participant.name}</span>

      {rightContent}
    </label>
  )
}

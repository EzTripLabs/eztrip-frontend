import type { QueryClient } from '@tanstack/react-query'
import type { ParticipantSummary } from '@/types/participant-types'

export type ParticipantRemovedMessage = {
  participantSummary: ParticipantSummary
}

export const participantRemovedHandler = (payload: ParticipantRemovedMessage, queryClient: QueryClient) => {}

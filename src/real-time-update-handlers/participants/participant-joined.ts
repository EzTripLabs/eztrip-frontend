import type { QueryClient } from '@tanstack/react-query'
import type { ParticipantSummary } from '@/types/participant-types'

export type ParticipantJoinedMessage = {
  participantSummary: ParticipantSummary
}

export const participantJoinedHandler = (payload: ParticipantJoinedMessage, queryClient: QueryClient) => {}

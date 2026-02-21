import type { ParticipantSummary } from '@/types/participant-types'
import type { IRealTimeHandler } from '..'

export type ParticipantRemovedMessage = {
  participantSummary: ParticipantSummary
}

export const participantRemovedHandler: IRealTimeHandler<ParticipantRemovedMessage> = (payload, { queryClient }) => {
  console.log({ payload, queryClient })
}

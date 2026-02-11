import { eztripApi } from '../eztrip-api'

export type RemoveParticipantService = (params: { tripId: string; participantId: string }) => Promise<void>

export const removeParticipantService: RemoveParticipantService = params =>
  eztripApi.put(`/trips/${params.tripId}/participants/${params.participantId}/remove`)

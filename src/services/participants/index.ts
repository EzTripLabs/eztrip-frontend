import type { PermissionKey } from '@/types/permissions-types'
import { eztripApi } from '../eztrip-api'

export type GetParticipantPermissionsResponse = {
  isAdmin: boolean
  permissions: Record<PermissionKey, string>
}

export type GetParticipantPermissionsService = (
  params: { tripId: string; participantId: string },
  signal: AbortSignal,
) => Promise<GetParticipantPermissionsResponse>

export const getParticipantPermissionsService: GetParticipantPermissionsService = params =>
  eztripApi
    .get(`/trips/${params.tripId}/participants/${params.participantId}/permissions`)
    .then(response => response.data)

export type RemoveParticipantService = (params: { tripId: string; participantId: string }) => Promise<void>

export const removeParticipantService: RemoveParticipantService = params =>
  eztripApi.put(`/trips/${params.tripId}/participants/${params.participantId}/remove`)

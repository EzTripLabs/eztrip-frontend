import type { Permission } from '@/types/permissions-types'
import { eztripApi } from '../eztrip-api'

export type GetParticipantPermissionsResponse = {
  isAdmin: boolean
  permissions: Permission[]
}

export type GetParticipantPermissionsService = (
  params: { tripId: string; participantId: string },
  signal: AbortSignal,
) => Promise<GetParticipantPermissionsResponse>

export const getParticipantPermissionsService: GetParticipantPermissionsService = params =>
  eztripApi
    .get(`/trips/${params.tripId}/participants/${params.participantId}/permissions`)
    .then(response => response.data)

export type UpdateParticipantPermissionsService = (params: {
  tripId: string
  participantId: string
  permissions: Permission[]
}) => Promise<void>

export const updateParticipantPermissionsService: UpdateParticipantPermissionsService = params =>
  eztripApi.put(`/trips/${params.tripId}/participants/${params.participantId}/permissions`, {
    permissions: params.permissions,
  })

export type RemoveParticipantService = (params: { tripId: string; participantId: string }) => Promise<void>

export const removeParticipantService: RemoveParticipantService = params =>
  eztripApi.put(`/trips/${params.tripId}/participants/${params.participantId}/remove`)

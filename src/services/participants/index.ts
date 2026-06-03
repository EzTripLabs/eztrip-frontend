import type { Permission } from '@/types/permissions-types'
import type { BudgetSummary } from '@/types/trip-types'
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

type SetParticipantBudgetRequest = {
  tripId: string
  amount: number
  currency: string
}

export type SetParticipantBudgetService = (body: SetParticipantBudgetRequest) => Promise<void>

export const setParticipantBudgetService: SetParticipantBudgetService = ({ tripId, ...body }) =>
  eztripApi.put(`/trips/${tripId}/participants/me/budget`, body)

export type GetParticipantBudgetService = (tripId: string, signal: AbortSignal) => Promise<BudgetSummary | null>

export const getParticipantBudgetService: GetParticipantBudgetService = async (tripId, signal) => {
  const { data } = await eztripApi.get(`/trips/${tripId}/participants/me/budget`, { signal })

  return data
}

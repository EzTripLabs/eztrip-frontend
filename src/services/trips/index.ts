import type { Permission } from '@/types/permissions-types'
import type { TripSummary } from '@/types/trip-types'
import { eztripApi } from '../eztrip-api'

export type GetTripsService = (signal: AbortSignal) => Promise<TripSummary[]>

export const getTripsService: GetTripsService = async signal => {
  const { data } = await eztripApi.get('/trips', { signal })

  return data.trips
}

export type GetTripByIdService = (tripId: string, signal: AbortSignal) => Promise<TripSummary>

export const getTripByIdService: GetTripByIdService = async (tripId, signal) => {
  const { data } = await eztripApi.get(`/trips/${tripId}`, { signal })

  return data
}

type CreateTripRequest = {
  name: string
  destination: string
  startAt: Date
  endAt: Date
  permissions: Permission[]
}

export type CreateTripService = (body: CreateTripRequest) => Promise<{ tripId: string }>

export const createTripService: CreateTripService = async body => {
  const { data } = await eztripApi.post('/trips', body)

  return data
}

type UpdateTripRequest = {
  tripId: string
  name: string
  destination: string
  startAt: Date
  endAt: Date
}

export type UpdateTripService = (body: UpdateTripRequest) => Promise<void>

export const updateTripService: UpdateTripService = ({ tripId, ...body }) => eztripApi.put(`/trips/${tripId}`, body)

type SetParticipantBudgetRequest = {
  tripId: string
  amount: number
  currency: string
}

export type SetParticipantBudgetService = (body: SetParticipantBudgetRequest) => Promise<void>

export const setParticipantBudgetService: SetParticipantBudgetService = ({ tripId, ...body }) =>
  eztripApi.put(`/trips/${tripId}/budget`, body)

export type DeleteTripService = (tripId: string) => Promise<void>

export const deleteTripService: DeleteTripService = tripId => eztripApi.delete(`/trips/${tripId}`)

export type GetTripPermissionsResponse = {
  permissions: Permission[]
}

export type GetTripPermissionsService = (tripId: string, signal: AbortSignal) => Promise<GetTripPermissionsResponse>

export const getTripPermissionsService: GetTripPermissionsService = async (tripId, signal) => {
  const { data } = await eztripApi.get(`/trips/${tripId}/permissions`, { signal })

  return data
}

export type UpdateTripPermissionsService = (params: {
  tripId: string
  permissions: Permission[]
  applyToAllParticipants: boolean
  participantIds: string[]
}) => Promise<void>

export const updateTripPermissionsService: UpdateTripPermissionsService = params =>
  eztripApi.put(`/trips/${params.tripId}/permissions`, {
    permissions: params.permissions,
    applyToAllParticipants: params.applyToAllParticipants,
    participantIds: params.participantIds,
  })

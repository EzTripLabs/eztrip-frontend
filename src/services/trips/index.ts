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
  permissions: { module: string; value: string }[]
}

export type CreateTripService = (body: CreateTripRequest) => Promise<{ tripId: string }>

export const createTripService: CreateTripService = async body => {
  const { data } = await eztripApi.post('/trips', body)

  return data
}

export type GetTripPermissionsResponse = {
  permissions: { module: string; value: string }[]
}

export type GetTripPermissionsService = (tripId: string, signal: AbortSignal) => Promise<GetTripPermissionsResponse>

export const getTripPermissionsService: GetTripPermissionsService = async (tripId, signal) => {
  const { data } = await eztripApi.get(`/trips/${tripId}/permissions`, { signal })

  return data
}

export type UpdateTripPermissionsService = (params: {
  tripId: string
  permissions: { module: string; value: string }[]
  applyToAllParticipants: boolean
  participantIds: string[]
}) => Promise<void>

export const updateTripPermissionsService: UpdateTripPermissionsService = params =>
  eztripApi.put(`/trips/${params.tripId}/permissions`, {
    permissions: params.permissions,
    applyToAllParticipants: params.applyToAllParticipants,
    participantIds: params.participantIds,
  })

import type { TripSummary } from '@/types/trip-types'
import { eztripApi } from '../eztrip-api'

const MOCK_LOADING_DELAY_IN_MS = 900

const applyMockLoadingDelay = async () => {
  if (!import.meta.env.DEV) {
    return
  }

  await new Promise(resolve => setTimeout(resolve, MOCK_LOADING_DELAY_IN_MS))
}

export type GetTripsService = (signal: AbortSignal) => Promise<TripSummary[]>

export const getTripsService: GetTripsService = async signal => {
  const { data } = await eztripApi.get('/trips', { signal })

  return data.trips
}

export type GetTripByIdService = (tripId: string, signal: AbortSignal) => Promise<TripSummary>

export const getTripByIdService: GetTripByIdService = async (tripId, signal) => {
  await applyMockLoadingDelay()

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

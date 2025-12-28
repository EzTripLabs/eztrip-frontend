import type { TripSummary } from '@/types/trip-types'
import { eztripApi } from '../eztrip-api'

export type GetTripsService = () => Promise<TripSummary[]>

export const getTripsService: GetTripsService = async () => {
  const { data } = await eztripApi.get('/trips')

  return data.trips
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

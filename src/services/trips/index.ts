import type { Trip } from '@/types/trip-types'
import { httpClient } from '../http-client'

export type GetTripsService = () => Promise<Trip[]>

export const getTripsService: GetTripsService = async () => {
  const { data } = await httpClient.get('/trips')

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
  const { data } = await httpClient.post('/trips', body)

  return data
}

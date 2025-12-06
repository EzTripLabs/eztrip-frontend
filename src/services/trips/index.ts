import { httpClient } from '../http-client'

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

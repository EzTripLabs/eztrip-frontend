import type { QueryClient } from '@tanstack/react-query'
import { QueryKeys } from '@/types/query-keys'
import type { TripSummary } from '@/types/trip-types'
import type { IRealTimeHandler } from '..'

export type TripUpdatedMessage = {
  tripSummary: TripSummary
}

export const tripUpdatedHandler: IRealTimeHandler<TripUpdatedMessage> = (payload, { queryClient }) => {
  updateTrip(payload, queryClient)
  updateTrips(payload, queryClient)
}

const updateTrip = (payload: TripUpdatedMessage, queryClient: QueryClient) => {
  const queryKey = [QueryKeys.GetTripById, payload.tripSummary.id]

  try {
    queryClient.setQueryData<TripSummary | undefined>(queryKey, oldData => {
      if (!oldData) {
        return undefined
      }

      return {
        ...payload.tripSummary,
      }
    })
  } catch {
    queryClient.invalidateQueries({ queryKey })
  }
}

const updateTrips = (payload: TripUpdatedMessage, queryClient: QueryClient) => {
  const queryKey = [QueryKeys.GetTrips]

  try {
    queryClient.setQueryData<TripSummary[] | undefined>(queryKey, oldData => {
      if (!oldData) {
        return undefined
      }

      return oldData.map(tripSummary =>
        tripSummary.id === payload.tripSummary.id
          ? {
              ...payload.tripSummary,
            }
          : tripSummary,
      )
    })
  } catch {
    queryClient.invalidateQueries({ queryKey })
  }
}

import { QueryKeys } from '@/types/query-keys'
import type { TripSummary } from '@/types/trip-types'
import type { IRealTimeHandler } from '..'

export type TripDeletedMessage = {
  tripId: string
  tripName: string
  deletedByUserId: string
}

export const tripDeletedHandler: IRealTimeHandler<TripDeletedMessage> = (payload, resources) => {
  updateTrips(payload, resources)
  clearTripDetails(payload, resources)
  redirectIfUserIsOnDeletedTrip(payload, resources)
}

const updateTrips: IRealTimeHandler<TripDeletedMessage> = (payload, { queryClient }) => {
  const queryKey = [QueryKeys.GetTrips]

  try {
    queryClient.setQueryData<TripSummary[] | undefined>(queryKey, oldData => {
      if (!oldData) {
        return undefined
      }

      return oldData.filter(trip => trip.id !== payload.tripId)
    })
  } catch {
    queryClient.invalidateQueries({ queryKey })
  }
}

const clearTripDetails: IRealTimeHandler<TripDeletedMessage> = (payload, { queryClient }) => {
  const queryKey = [QueryKeys.GetTripById, payload.tripId]

  try {
    queryClient.removeQueries({ queryKey, exact: true })
  } catch {
    queryClient.invalidateQueries({ queryKey })
  }
}

const redirectIfUserIsOnDeletedTrip: IRealTimeHandler<TripDeletedMessage> = (
  payload,
  { location, navigate, toast, t },
) => {
  if (location.pathname.startsWith(`/trips/${payload.tripId}`)) {
    toast.info(t('Trip {{tripName}} was deleted.', { tripName: payload.tripName }))
    navigate({ to: '/trips' })
  }
}

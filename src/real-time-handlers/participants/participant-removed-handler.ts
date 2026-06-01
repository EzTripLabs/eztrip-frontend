import { QueryKeys } from '@/types/query-keys'
import type { TripSummary } from '@/types/trip-types'
import type { IRealTimeHandler } from '..'

export type ParticipantRemovedMessage = {
  tripId: string
  tripName: string
  removedUserId: string
  removedByUserId: string
}

export const participantRemovedHandler: IRealTimeHandler<ParticipantRemovedMessage> = (payload, resources) => {
  const isTheCurrentUserTheRemovedParticipant = resources.currentUser.id === payload.removedUserId

  if (isTheCurrentUserTheRemovedParticipant) {
    redirectRemovedUserToTripsPage(payload, resources)
    removeTripFromTripsList(payload, resources)

    return
  }

  updateTrip(payload, resources)

  updateTrips(payload, resources)
}

const updateTrip: IRealTimeHandler<ParticipantRemovedMessage> = (payload, { queryClient }) => {
  const queryKey = [QueryKeys.GetTripById, payload.tripId]

  try {
    queryClient.setQueryData<TripSummary | undefined>(queryKey, oldData => {
      if (!oldData) {
        return undefined
      }

      return {
        ...oldData,
        participants: oldData.participants.filter(p => p.userId !== payload.removedUserId),
      }
    })
  } catch {
    queryClient.invalidateQueries({ queryKey })
  }
}

const updateTrips: IRealTimeHandler<ParticipantRemovedMessage> = (payload, { queryClient }) => {
  const queryKey = [QueryKeys.GetTrips]

  try {
    queryClient.setQueryData<TripSummary[] | undefined>(queryKey, oldData => {
      if (!oldData) {
        return undefined
      }

      const updatedData = oldData.map(tripSummary => {
        if (tripSummary.id === payload.tripId) {
          return {
            ...tripSummary,
            participants: tripSummary.participants.filter(p => p.userId !== payload.removedUserId),
          }
        }

        return tripSummary
      })

      return updatedData
    })
  } catch {
    queryClient.invalidateQueries({ queryKey })
  }
}

const removeTripFromTripsList: IRealTimeHandler<ParticipantRemovedMessage> = (payload, { queryClient }) => {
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

const redirectRemovedUserToTripsPage: IRealTimeHandler<ParticipantRemovedMessage> = (
  payload,
  { toast, t, navigate, location },
) => {
  if (location.pathname.startsWith(`/trips/${payload.tripId}`)) {
    toast.info(t('You have been removed from the trip {{tripName}}.', { tripName: payload.tripName }), {
      duration: 7000,
    })

    navigate({ to: '/trips' })
  }
}

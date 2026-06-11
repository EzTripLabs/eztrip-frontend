import type { QueryClient } from '@tanstack/react-query'
import type { ParticipantSummary } from '@/types/participant-types'
import { QueryKeys } from '@/types/query-keys'
import type { TripSummary } from '@/types/trip-types'
import type { IRealTimeHandler } from '..'

export type ParticipantJoinedMessage = {
  participantSummary: ParticipantSummary
}

export const participantJoinedHandler: IRealTimeHandler<ParticipantJoinedMessage> = (payload, resources) => {
  const isTheCurrentUserTheNewParticipant = resources.currentUser.id === payload.participantSummary.userId

  if (isTheCurrentUserTheNewParticipant) {
    resources.sendToServer('JoinTripGroupAsync', payload.participantSummary.tripId).catch(console.error)

    return
  }

  updateTrip(payload, resources.queryClient)

  updateTrips(payload, resources.queryClient)
}

const updateTrip = (payload: ParticipantJoinedMessage, queryClient: QueryClient) => {
  const queryKey = [QueryKeys.GetTripById, payload.participantSummary.tripId]

  try {
    queryClient.setQueryData<TripSummary | undefined>(queryKey, oldData => {
      if (!oldData) {
        return undefined
      }

      return {
        ...oldData,
        participants: [...oldData.participants, payload.participantSummary],
      }
    })
  } catch {
    queryClient.invalidateQueries({ queryKey })
  }
}

const updateTrips = (payload: ParticipantJoinedMessage, queryClient: QueryClient) => {
  const queryKey = [QueryKeys.GetTrips]

  try {
    queryClient.setQueryData<TripSummary[] | undefined>(queryKey, oldData => {
      if (!oldData) {
        return undefined
      }

      const updatedData = oldData.map(tripSummary => {
        if (tripSummary.id === payload.participantSummary.tripId) {
          return {
            ...tripSummary,
            participants: [...tripSummary.participants, payload.participantSummary],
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

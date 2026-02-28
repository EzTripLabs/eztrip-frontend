import type { AccessRequestSummary } from '@/types/access-request-types'
import { QueryKeys } from '@/types/query-keys'
import type { TripSummary } from '@/types/trip-types'
import type { IRealTimeHandler } from '..'

export type AccessRequestAcceptedMessage = {
  accessRequestId: string
  reviewerId: string
  requesterId: string
  tripSummary: TripSummary
}

export const accessRequestAcceptedHandler: IRealTimeHandler<AccessRequestAcceptedMessage> = (payload, resources) => {
  const isTheCurrentUserTheNewParticipant = resources.currentUser.id === payload.requesterId

  if (isTheCurrentUserTheNewParticipant) {
    putNewTripOnTheList(payload, resources)

    alertTheUserAboutTheNewTrip(payload, resources)

    resources.sendToServer('JoinTripGroupAsync', payload.tripSummary.id)

    return
  }

  updateAccessRequests(payload, resources)
}

const updateAccessRequests: IRealTimeHandler<AccessRequestAcceptedMessage> = (
  payload: AccessRequestAcceptedMessage,
  { queryClient },
) => {
  const queryKey = [QueryKeys.GetAccessRequests, payload.tripSummary.id]

  try {
    queryClient.setQueryData<AccessRequestSummary[] | undefined>(
      queryKey,
      oldData => oldData?.filter(request => request.id !== payload.accessRequestId) ?? [],
    )
  } catch {
    queryClient.invalidateQueries({ queryKey })
  }
}

const putNewTripOnTheList: IRealTimeHandler<AccessRequestAcceptedMessage> = (
  payload: AccessRequestAcceptedMessage,
  { queryClient },
) => {
  const queryKey = [QueryKeys.GetTrips]

  try {
    queryClient.setQueryData<TripSummary[] | undefined>(queryKey, oldData => {
      if (!oldData) {
        return undefined
      }

      return [...oldData, payload.tripSummary]
    })
  } catch {
    queryClient.invalidateQueries({ queryKey })
  }
}

const alertTheUserAboutTheNewTrip: IRealTimeHandler<AccessRequestAcceptedMessage> = (
  payload: AccessRequestAcceptedMessage,
  { toast, t, navigate },
) => {
  const reviewer = payload.tripSummary.participants.find(p => p.userId === payload.reviewerId)

  toast(t('You are now part of the {{tripName}} trip', { tripName: payload.tripSummary.name }), {
    description: t('{{reviewerName}} accepted your request.', { reviewerName: reviewer?.name ?? '' }),
    duration: 7000,
    action: {
      label: t('See more'),
      onClick: () => navigate({ to: '/trips/$tripId', params: { tripId: payload.tripSummary.id } }),
    },
  })
}

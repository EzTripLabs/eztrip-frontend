import type { AccessRequestSummary } from '@/types/access-request-types'
import { QueryKeys } from '@/types/query-keys'
import type { IRealTimeHandler } from '..'

export type AccessRequestRejectedMessage = {
  accessRequestId: string
  reviewerId: string
  requesterId: string
  tripId: string
  tripName: string
}

export const accessRequestRejectedHandler: IRealTimeHandler<AccessRequestRejectedMessage> = (payload, resources) => {
  const isTheCurrentUserTheRejected = resources.currentUser.id === payload.requesterId

  if (isTheCurrentUserTheRejected) {
    alertTheUserAboutTheRejection(payload, resources)

    return
  }

  updateAccessRequests(payload, resources)
}

const updateAccessRequests: IRealTimeHandler<AccessRequestRejectedMessage> = (
  payload: AccessRequestRejectedMessage,
  { queryClient },
) => {
  const queryKey = [QueryKeys.GetAccessRequests, payload.tripId]

  try {
    queryClient.setQueryData<AccessRequestSummary[] | undefined>(
      queryKey,
      oldData => oldData?.filter(request => request.id !== payload.accessRequestId) ?? [],
    )
  } catch {
    queryClient.invalidateQueries({ queryKey })
  }
}

const alertTheUserAboutTheRejection: IRealTimeHandler<AccessRequestRejectedMessage> = (
  payload: AccessRequestRejectedMessage,
  { toast, t },
) => {
  toast.error(t('Access request not approved'), {
    description: t('Your request to access the trip {{tripName}} was not approved.', { tripName: payload.tripName }),
    duration: 7000,
  })
}

import type { AccessRequestSummary } from '@/types/access-request-types'
import { QueryKeys } from '@/types/query-keys'
import type { IRealTimeHandler } from '..'

export type AccessRequestedMessage = {
  tripId: string
  accessRequestSummary: AccessRequestSummary
}

export const accessRequestedHandler: IRealTimeHandler<AccessRequestedMessage> = (payload, { queryClient }) => {
  const queryKey = [QueryKeys.GetAccessRequests, payload.tripId]

  try {
    queryClient.setQueryData<AccessRequestSummary[] | undefined>(queryKey, oldData => {
      if (!oldData) {
        return [payload.accessRequestSummary]
      }

      return [...oldData, payload.accessRequestSummary]
    })
  } catch {
    queryClient.invalidateQueries({ queryKey })
  }
}

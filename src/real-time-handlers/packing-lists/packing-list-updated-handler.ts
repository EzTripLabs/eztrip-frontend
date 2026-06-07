import type { QueryClient } from '@tanstack/react-query'
import type { PackingList } from '@/types/packing.types'
import { QueryKeys } from '@/types/query-keys'
import type { IRealTimeHandler } from '..'

export type PackingListUpdatedMessage = {
  tripId: string
  userId: string
  packingList: PackingList
}

export const packingListUpdatedHandler: IRealTimeHandler<PackingListUpdatedMessage> = (
  payload,
  { currentUser, queryClient },
) => {
  if (payload.userId !== currentUser.id) {
    return
  }

  updatePackingList(payload, queryClient)
}

const updatePackingList = (payload: PackingListUpdatedMessage, queryClient: QueryClient) => {
  const queryKey = [QueryKeys.GetPackingList, payload.tripId]

  try {
    queryClient.setQueryData<PackingList | undefined>(queryKey, oldData => {
      if (!oldData) {
        return undefined
      }

      return payload.packingList
    })
  } catch {
    queryClient.invalidateQueries({ queryKey })
  }
}

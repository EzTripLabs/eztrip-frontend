import type { GetParticipantPermissionsResponse } from '@/services/participants'
import type { Permission } from '@/types/permissions-types'
import { QueryKeys } from '@/types/query-keys'
import type { IRealTimeHandler } from '..'

export type PermissionsUpdatedMessage = {
  tripId: string
  userId: string
  permissions: Permission[]
}

export const permissionsUpdatedHandler: IRealTimeHandler<PermissionsUpdatedMessage> = (
  payload,
  { currentUser, queryClient },
) => {
  if (payload.userId !== currentUser.id) {
    return
  }

  queryClient.setQueryData<GetParticipantPermissionsResponse | undefined>(
    [QueryKeys.GetParticipantPermissions, payload.tripId, currentUser.id],
    oldData => {
      return {
        isAdmin: oldData?.isAdmin || false,
        permissions: payload.permissions,
      }
    },
  )

  queryClient.invalidateQueries({ queryKey: [QueryKeys.GetTripPermissions, payload.tripId] })
}

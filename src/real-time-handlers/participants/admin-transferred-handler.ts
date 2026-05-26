import type { GetParticipantPermissionsResponse } from '@/services/participants'
import { QueryKeys } from '@/types/query-keys'
import type { IRealTimeHandler } from '..'

export type AdminTransferredMessage = {
  tripId: string
  previousAdminId: string
  newAdminId: string
}

export const adminTransferredHandler: IRealTimeHandler<AdminTransferredMessage> = (
  payload,
  { queryClient, currentUser, toast, t },
) => {
  const isCurrentUserNewAdmin = currentUser.id === payload.newAdminId

  if (!isCurrentUserNewAdmin) {
    return
  }

  queryClient.setQueryData<GetParticipantPermissionsResponse | undefined>(
    [QueryKeys.GetParticipantPermissions, payload.tripId, currentUser.id],
    oldData => ({
      isAdmin: true,
      permissions: oldData?.permissions.map(p => ({ ...p, value: 'true' })) ?? [],
    }),
  )

  toast.info(t('You are now the trip admin'), { duration: 5000 })
}

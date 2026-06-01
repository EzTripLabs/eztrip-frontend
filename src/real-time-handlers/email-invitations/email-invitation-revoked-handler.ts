import { QueryKeys } from '@/types/query-keys'
import type { IRealTimeHandler } from '..'

export type EmailInvitationRevokedMessage = {
  invitationId: string
  tripId: string
  email: string
}

export const emailInvitationRevokedHandler: IRealTimeHandler<EmailInvitationRevokedMessage> = (
  payload,
  { queryClient },
) => {
  queryClient.invalidateQueries({ queryKey: [QueryKeys.GetEmailInvitations, payload.tripId] })
}

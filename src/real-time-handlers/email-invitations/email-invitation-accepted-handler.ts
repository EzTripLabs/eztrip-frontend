import { QueryKeys } from '@/types/query-keys'
import type { IRealTimeHandler } from '..'

export type EmailInvitationAcceptedMessage = {
  invitationId: string
  tripId: string
  email: string
}

export const emailInvitationAcceptedHandler: IRealTimeHandler<EmailInvitationAcceptedMessage> = (
  payload,
  { queryClient },
) => {
  queryClient.invalidateQueries({ queryKey: [QueryKeys.GetEmailInvitations, payload.tripId] })
}

import { QueryKeys } from '@/types/query-keys'
import type { IRealTimeHandler } from '..'

export type EmailInvitationCreatedMessage = {
  invitationId: string
  tripId: string
  email: string
  expiresAt: string
}

export const emailInvitationCreatedHandler: IRealTimeHandler<EmailInvitationCreatedMessage> = (
  payload,
  { queryClient },
) => {
  queryClient.invalidateQueries({ queryKey: [QueryKeys.GetEmailInvitations, payload.tripId] })
}

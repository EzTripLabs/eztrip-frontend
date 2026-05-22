import { eztripApi } from '../eztrip-api'

export type EmailInvitationItem = {
  id: string
  email: string
  expiresAt: string
  createdAt: string
}

export type EmailInvitationErrorResponse = {
  email: string
  error: string
  errorValues?: Record<string, string> | null
}

export type SendEmailInvitationsResponse = {
  sent: number
  errors: EmailInvitationErrorResponse[]
}

export type SendEmailInvitationsService = (params: {
  tripId: string
  emails: string[]
}) => Promise<SendEmailInvitationsResponse>

export const sendEmailInvitationsService: SendEmailInvitationsService = ({ tripId, emails }) =>
  eztripApi.post(`/trips/${tripId}/invitations/email`, { emails }).then(response => response.data)

export type GetEmailInvitationsService = (tripId: string) => Promise<EmailInvitationItem[]>

export const getEmailInvitationsService: GetEmailInvitationsService = tripId =>
  eztripApi.get(`/trips/${tripId}/invitations/email`).then(response => response.data)

export type RevokeEmailInvitationService = (params: { tripId: string; invitationId: string }) => Promise<void>

export const revokeEmailInvitationService: RevokeEmailInvitationService = ({ tripId, invitationId }) =>
  eztripApi.post(`/trips/${tripId}/invitations/email/${invitationId}/revoke`).then(response => response.data)

export type ValidateEmailInvitationResponse = {
  trip: {
    name: string
    destination: string
    startAt: Date
    endAt: Date
  }
  email: string
  isAccepted: boolean
  isExpired: boolean
}

export type ValidateEmailInvitationService = (
  params: { token: string },
  signal: AbortSignal,
) => Promise<ValidateEmailInvitationResponse>

export const validateEmailInvitationService: ValidateEmailInvitationService = ({ token }, signal) =>
  eztripApi.get(`/email-invitations/${token}`, { signal }).then(response => response.data)

type AcceptEmailInvitationResponse = {
  tripId: string
}

export type AcceptEmailInvitationService = (params: { token: string }) => Promise<AcceptEmailInvitationResponse>

export const acceptEmailInvitationService: AcceptEmailInvitationService = ({ token }) =>
  eztripApi.post(`/email-invitations/${token}/accept`).then(response => response.data)

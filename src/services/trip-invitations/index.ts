import { eztripApi } from '../eztrip-api'

export type GenerateInvitationLinkResponse = {
  invitationUrl: string
  expiresAt: Date
}

export type GenerateInvitationLinkService = (
  params: { tripId: string },
  signal: AbortSignal,
) => Promise<GenerateInvitationLinkResponse>

export const generateInvitationLinkService: GenerateInvitationLinkService = ({ tripId }, signal) => {
  return eztripApi.post(`/trips/${tripId}/invitations/link`, { signal }).then(response => response.data)
}

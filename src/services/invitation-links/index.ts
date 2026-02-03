import type { Avatar } from '@/types/avatar-types'
import { eztripApi } from '../eztrip-api'

type ValidateInvitationLinkResponse = {
  trip: {
    name: string
    destination: string
    startAt: Date
    endAt: Date
  }
  participants: Avatar[]
}
export type ValidateInvitationLinkService = (
  params: { token: string },
  signal: AbortSignal,
) => Promise<ValidateInvitationLinkResponse>

export const validateInvitationLinkService: ValidateInvitationLinkService = ({ token }, signal) =>
  eztripApi.get(`/invitation-links/${token}`, { signal }).then(response => response.data)

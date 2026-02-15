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
  isRequesterParticipant: boolean
}

export type ValidateInvitationLinkService = (
  params: { token: string },
  signal: AbortSignal,
) => Promise<ValidateInvitationLinkResponse>

export const validateInvitationLinkService: ValidateInvitationLinkService = ({ token }, signal) =>
  eztripApi.get(`/invitation-links/${token}`, { signal }).then(response => response.data)

export type RequestAccessService = (params: { token: string }) => Promise<void>

export const requestAccessService: RequestAccessService = ({ token }) =>
  eztripApi.post(`/invitation-links/${token}/request-access`)

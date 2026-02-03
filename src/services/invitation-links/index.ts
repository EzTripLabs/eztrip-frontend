import type { TripSummary } from '@/types/trip-types'
import { eztripApi } from '../eztrip-api'

export type ValidateInvitationLinkService = (params: { token: string }, signal: AbortSignal) => Promise<TripSummary>

export const validateInvitationLinkService: ValidateInvitationLinkService = ({ token }, signal) =>
  eztripApi.get(`/invitation-links/${token}`, { signal }).then(response => response.data)

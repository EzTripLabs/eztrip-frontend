import type { AccessRequestSummary } from '@/types/access-request-types'
import { eztripApi } from '../eztrip-api'

export type GetAccessRequestsService = (params: { tripId: string }) => Promise<AccessRequestSummary[]>

export const getAccessRequestsService: GetAccessRequestsService = params =>
  eztripApi.get(`/trips/${params.tripId}/access-requests`).then(r => r.data)

export type AcceptAccessRequestService = (params: { tripId: string; accessRequestId: string }) => Promise<void>

export const acceptAccessRequestService: AcceptAccessRequestService = params =>
  eztripApi.put(`/trips/${params.tripId}/access-requests/${params.accessRequestId}/accept`)

export type RejectAccessRequestService = (params: { tripId: string; accessRequestId: string }) => Promise<void>

export const rejectAccessRequestService: RejectAccessRequestService = params =>
  eztripApi.put(`/trips/${params.tripId}/access-requests/${params.accessRequestId}/reject`)

import type { Avatar } from './avatar-types'

export type AccessRequestSummary = {
  id: string
  requesterId: string
  requesterName: string
  requesterAvatar: Avatar
  requestedAt: Date
}

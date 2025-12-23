import type { Avatar } from './avatar-types'

export type ParticipantSummary = {
  tripId: string
  userId: string
  name: string
  isAdmin: boolean
  avatar: Avatar
}

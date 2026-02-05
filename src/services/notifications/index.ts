import type { Notification, NotificationStatus } from '@/types/notification-types'
import { eztripApi } from '../eztrip-api'

export type GetNotificationsServiceResponse = {
  notifications: Notification[]
  unreadCount: number
}

export type GetNotificationsService = (params: {
  tripId: string
  status?: NotificationStatus
  page?: number
  pageSize?: number
}) => Promise<GetNotificationsServiceResponse>

export const getNotifications: GetNotificationsService = ({ tripId, ...params }) =>
  eztripApi.get(`/trips/${tripId}/notifications`, { params }).then(r => r.data)

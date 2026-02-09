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

export const getNotificationsService: GetNotificationsService = ({ tripId, ...params }) =>
  eztripApi.get(`/trips/${tripId}/notifications`, { params }).then(r => r.data)

export type MarkNotificationAsReadService = (params: { tripId: string; notificationId: string }) => Promise<void>

export const markNotificationAsReadService: MarkNotificationAsReadService = ({ tripId, notificationId }) =>
  eztripApi.put(`/trips/${tripId}/notifications/${notificationId}/read`).then(r => r.data)

export type MarkAllNotificationsAsReadService = (params: { tripId: string }) => Promise<void>

export const markAllNotificationsAsReadService: MarkAllNotificationsAsReadService = ({ tripId }) =>
  eztripApi.put(`/trips/${tripId}/notifications/read-all`).then(r => r.data)

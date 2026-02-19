import type { QueryClient } from '@tanstack/react-query'

export type NotificationCreatedMessage = {
  notification: Notification
}

export const notificationCreatedHandler = (payload: NotificationCreatedMessage, queryClient: QueryClient) => {}

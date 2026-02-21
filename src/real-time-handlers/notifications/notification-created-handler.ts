import type { InfiniteData, QueryClient } from '@tanstack/react-query'
import type { GetNotificationsServiceResponse } from '@/services/notifications'
import { type Notification, NotificationStatus } from '@/types/notification-types'
import { QueryKeys } from '@/types/query-keys'
import type { IRealTimeHandler } from '..'

export type NotificationCreatedMessage = {
  tripId?: string
  notification: Notification
}

export const notificationCreatedHandler: IRealTimeHandler<NotificationCreatedMessage> = async (
  payload,
  { queryClient },
) => {
  updateForAllFilter(payload, queryClient)

  updateForUnreadFilter(payload, queryClient)
}

const updateForAllFilter = async (payload: NotificationCreatedMessage, queryClient: QueryClient) => {
  const queryKey = [QueryKeys.GetNotifications, { tripId: payload.tripId }]

  try {
    queryClient.setQueryData<InfiniteData<GetNotificationsServiceResponse, number> | undefined>(queryKey, oldData => {
      if (!oldData) {
        return undefined
      }

      const updatedPages = oldData?.pages.map((page, index) => {
        const isFirstPage = index === 0

        if (isFirstPage) {
          return {
            ...page,
            notifications: [payload.notification, ...page.notifications],
            unreadCount: page.unreadCount + 1,
          }
        }

        const isLastPage = index === oldData.pages.length - 1

        if (isLastPage) {
          return {
            ...page,
            unreadCount: page.unreadCount + 1,
          }
        }

        return page
      })

      return {
        ...oldData,
        pages: updatedPages,
      }
    })
  } catch {
    queryClient.invalidateQueries({ queryKey })
  }
}

const updateForUnreadFilter = async (payload: NotificationCreatedMessage, queryClient: QueryClient) => {
  const queryKey = [QueryKeys.GetNotifications, { tripId: payload.tripId, status: NotificationStatus.Unread }]

  try {
    queryClient.setQueryData<InfiniteData<GetNotificationsServiceResponse, number> | undefined>(queryKey, oldData => {
      if (!oldData) {
        return undefined
      }

      const updatedPages = oldData?.pages.map((page, index) => {
        const isFirstPage = index === 0

        if (isFirstPage) {
          return {
            ...page,
            notifications: [payload.notification, ...page.notifications],
            unreadCount: page.unreadCount + 1,
          }
        }

        const isLastPage = index === oldData.pages.length - 1

        if (isLastPage) {
          return {
            ...page,
            unreadCount: page.unreadCount + 1,
          }
        }

        return page
      })

      return {
        ...oldData,
        pages: updatedPages,
      }
    })
  } catch {
    queryClient.invalidateQueries({ queryKey })
  }
}

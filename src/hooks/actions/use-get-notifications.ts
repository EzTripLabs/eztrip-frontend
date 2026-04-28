import { useInfiniteQuery } from '@tanstack/react-query'
import { useEffect } from 'react'
import { useErrorHandler } from '@/hooks/helpers/use-error-handler'
import { getNotificationsService } from '@/services/notifications'
import type { NotificationStatus } from '@/types/notification-types'
import { QueryKeys } from '@/types/query-keys'

type Params = {
  tripId: string
  status?: NotificationStatus
  pageSize?: number
}

export const useGetNotifications = ({ tripId, status, pageSize = 20 }: Params) => {
  const { errorHandler } = useErrorHandler()

  const query = useInfiniteQuery({
    queryKey: [QueryKeys.GetNotifications, { tripId, status }],
    enabled: !!tripId,
    initialPageParam: 1,
    queryFn: ({ pageParam }) =>
      getNotificationsService({
        tripId,
        status,
        page: pageParam,
        pageSize,
      }),
    select(data) {
      return {
        ...data,
        notifications: data?.pages.flatMap(p => p.notifications) ?? [],
        unreadCount: data?.pages.at(-1)?.unreadCount ?? 0,
      }
    },
    getNextPageParam: (lastPage, pages) => {
      return lastPage.notifications?.length === pageSize ? pages.length + 1 : undefined
    },
    staleTime: 1000 * 60 * 5,
  })

  useEffect(() => {
    if (query.isError) {
      errorHandler(query.error)
    }
  }, [query.isError, query.error, errorHandler])

  return {
    notifications: query.data?.notifications ?? [],
    unreadCount: query.data?.unreadCount ?? 0,
    isLoading: query.isLoading,
    isFetchingNextPage: query.isFetchingNextPage,
    hasNextPage: query.hasNextPage,
    fetchNextPage: query.fetchNextPage,
  }
}

import { useInfiniteQuery } from '@tanstack/react-query'
import { useEffect, useMemo } from 'react'
import { getNotifications } from '@/services/notifications'
import type { NotificationStatus } from '@/types/notification-types'
import { QueryKeys } from '@/types/query-keys'
import { useErrorHandler } from '@/utils/use-error-handler'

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
      getNotifications({
        tripId,
        status,
        page: pageParam,
        pageSize,
      }),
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

  const notifications = useMemo(() => query.data?.pages.flatMap(p => p.notifications) ?? [], [query.data])

  const unreadCount = query.data?.pages[0]?.unreadCount ?? 0

  return {
    notifications,
    unreadCount,
    isLoading: query.isLoading,
    isFetchingNextPage: query.isFetchingNextPage,
    hasNextPage: query.hasNextPage,
    fetchNextPage: query.fetchNextPage,
  }
}

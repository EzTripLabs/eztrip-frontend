import { type InfiniteData, useMutation, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from '@tanstack/react-router'
import { BellIcon, EllipsisVerticalIcon, XIcon } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Drawer, DrawerClose, DrawerContent, DrawerHeader, DrawerTrigger } from '@/components/ui/drawer'
import { Separator } from '@/components/ui/separator'
import { useGetNotifications } from '@/hooks/actions/use-get-notifications'
import { useErrorHandler } from '@/hooks/helpers/use-error-handler'
import { useHasVerticalScrollbar } from '@/hooks/helpers/use-has-vertical-scrollbar'
import { cn } from '@/lib/utils'
import {
  type GetNotificationsServiceResponse,
  markAllNotificationsAsReadService,
  markNotificationAsReadService,
} from '@/services/notifications'
import { type Notification, NotificationStatus, NotificationType } from '@/types/notification-types'
import { QueryKeys } from '@/types/query-keys'
import { resolveMediaUrl } from '@/utils/resolve-media-url'
import { InfiniteScroll } from '../infinite-scroll'
import { Item, ItemContent, ItemTitle } from '../ui/item'
import { Popover, PopoverContent, PopoverTrigger } from '../ui/popover'
import { Skeleton } from '../ui/skeleton'

type NotificationsDrawerProps = {
  tripId: string
}

export function NotificationsDrawer({ tripId }: NotificationsDrawerProps) {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { hasScrollbar, listRef } = useHasVerticalScrollbar()

  const [filter, setFilter] = useState<NotificationStatus | undefined>(NotificationStatus.Unread)

  const { notifications, unreadCount, fetchNextPage, hasNextPage, isLoading, isFetchingNextPage } = useGetNotifications(
    {
      tripId,
      status: filter,
      pageSize: 20,
    },
  )

  const queryClient = useQueryClient()

  const { errorHandler } = useErrorHandler()

  const markNotificationAsReadMutation = useMutation({
    mutationFn: markNotificationAsReadService,
    onMutate: async ({ notificationId }) => {
      const queryKey = [QueryKeys.GetNotifications, { tripId, status: filter }]
      await queryClient.cancelQueries({ queryKey })

      queryClient.setQueryData<InfiniteData<GetNotificationsServiceResponse, number> | undefined>(
        queryKey,
        (oldData): InfiniteData<GetNotificationsServiceResponse, number> | undefined => {
          if (!oldData) {
            return undefined
          }

          const updatedPages = oldData?.pages.map(page => {
            return {
              ...page,
              notifications: page.notifications.map(notification => {
                if (notification.id === notificationId) {
                  return { ...notification, status: NotificationStatus.Read }
                }

                return notification
              }),
              unreadCount: page.unreadCount - 1,
            }
          })

          return {
            ...oldData,
            pages: updatedPages,
          }
        },
      )
    },
    onError: errorHandler,
  })

  const markAllNotificationsAsReadMutation = useMutation({
    mutationFn: markAllNotificationsAsReadService,
    onMutate: async () => {
      const queryKey = [QueryKeys.GetNotifications, { tripId, status: filter }]
      await queryClient.cancelQueries({ queryKey })

      queryClient.setQueryData<InfiniteData<GetNotificationsServiceResponse, number> | undefined>(
        queryKey,
        (oldData): InfiniteData<GetNotificationsServiceResponse, number> | undefined => {
          if (!oldData) {
            return undefined
          }

          const updatedPages = oldData?.pages.map(page => {
            return {
              ...page,
              notifications: page.notifications.map(notification => {
                return { ...notification, status: NotificationStatus.Read }
              }),
              unreadCount: 0,
            }
          })

          return {
            ...oldData,
            pages: updatedPages,
          }
        },
      )
    },
    onError: errorHandler,
  })

  const handleMarkAllAsRead = () => {
    markAllNotificationsAsReadMutation.mutateAsync({ tripId })
  }

  const handleClick = (notification: Notification) => {
    const isUnread = notification.status === NotificationStatus.Unread

    switch (notification.type) {
      case NotificationType.TripAccessRequest:
        if (isUnread) {
          navigate({
            from: '/trips/$tripId',
            to: '/trips/$tripId/participants',
            params: ({ tripId }) => ({ tripId }),
            search: { showAccessRequests: true },
          })
        }
        break

      default:
        break
    }

    if (isUnread) {
      markNotificationAsReadMutation.mutate({ tripId, notificationId: notification.id })
    }
  }

  return (
    <Drawer direction="right">
      <DrawerTrigger className="relative">
        <BellIcon className="size-6" />

        {/* Contador de notificações */}
        {unreadCount > 0 && (
          <div className="absolute -top-1 right-0 translate-x-1/2 min-w-4 max-h-4 px-1 flex items-center justify-center font-mono text-xs bg-primary rounded-full">
            {unreadCount > 99 ? '99+' : unreadCount}
          </div>
        )}
      </DrawerTrigger>

      <DrawerContent className="w-9/10 max-w-[350px] gap-4 py-6 px-4">
        <DrawerHeader className="p-0 flex flex-row items-center justify-between gap-2">
          <h2>{t('Notifications')}</h2>

          <div className="flex items-center gap-2">
            <Popover>
              <PopoverTrigger>
                <EllipsisVerticalIcon className="size-5" />
              </PopoverTrigger>

              <PopoverContent align="end" className="max-w-max p-0 border-0">
                <Item variant="default" size="sm" onClick={handleMarkAllAsRead}>
                  <ItemContent>
                    <ItemTitle>{t('Mark all as read')}</ItemTitle>
                  </ItemContent>
                </Item>
              </PopoverContent>
            </Popover>

            <DrawerClose>
              <XIcon className="size-5" />
            </DrawerClose>
          </div>
        </DrawerHeader>

        <Separator />

        <div className="flex items-center gap-2">
          {[
            {
              label: t('All'),
              isActive: filter === undefined,
              action: () => setFilter(undefined),
            },
            {
              label: t('Unread'),
              isActive: filter === NotificationStatus.Unread,
              action: () => setFilter(NotificationStatus.Unread),
            },
          ].map(filterItem => (
            <div
              key={filterItem.label}
              className={cn('max-w-max py-1 px-3 bg-secondary rounded-xl', filterItem.isActive && 'bg-primary')}
              onClick={filterItem.action}
            >
              <span className="text-sm">{filterItem.label}</span>
            </div>
          ))}
        </div>

        {isLoading && (
          <div className="w-full flex flex-col overflow-hidden">
            {Array.from({ length: 7 }, (_, i) => (
              <NotificationItemSkeleton key={i.toString()} />
            ))}
          </div>
        )}

        {!isLoading && notifications.length === 0 && (
          <div className="w-full flex-1 flex flex-col gap-2 items-center justify-center">
            <BellIcon className="size-12 text-muted-foreground" />

            <span className="text-muted-foreground">{t('No notifications')}</span>
          </div>
        )}

        {!isLoading && notifications.length > 0 && (
          <InfiniteScroll
            ref={listRef}
            hasMore={hasNextPage}
            isLoading={isLoading}
            isFetchingNextPage={isFetchingNextPage}
            onLoadMore={fetchNextPage}
            className={cn('overflow-y-auto', hasScrollbar && 'pr-2')}
          >
            {notifications?.map(notification => (
              <NotificationItem
                key={notification.id}
                notification={notification}
                onClick={() => handleClick(notification)}
              />
            ))}
          </InfiniteScroll>
        )}
      </DrawerContent>
    </Drawer>
  )
}

type NotificationItemProps = {
  notification: Notification
  onClick: () => void
}

export const NotificationItem = ({ notification, onClick }: NotificationItemProps) => {
  const { t } = useTranslation()

  return (
    <div
      className={cn(
        'py-2 flex items-center gap-2 border-b last:border-0',
        notification.status !== NotificationStatus.Unread && 'opacity-50',
      )}
      onClick={onClick}
    >
      <div className="flex items-center -space-x-4">
        {notification.visual?.actors?.map((actor, i) => (
          <Avatar key={i.toString()} className="size-10 text-xs">
            <AvatarImage src={resolveMediaUrl(actor?.visual?.value)} alt={actor?.displayName} />

            <AvatarFallback>{actor?.displayName?.slice(0, 2).toLocaleUpperCase()}</AvatarFallback>
          </Avatar>
        ))}
      </div>

      <div>
        <p className="text-sm font-medium">{t(notification.title, notification.parameters)}</p>

        <p className="text-xs text-muted-foreground line-clamp-3">
          {t(notification.description, notification.parameters)}
        </p>
      </div>
    </div>
  )
}

const NotificationItemSkeleton = () => {
  return (
    <div className="w-full py-2 flex items-center gap-2 border-b last:border-0">
      <Skeleton className="size-12 rounded-full" />

      <div className="flex-1 flex flex-col gap-2">
        <Skeleton className="w-6/10 h-3" />

        <Skeleton className="w-8/10 h-3" />
      </div>
    </div>
  )
}

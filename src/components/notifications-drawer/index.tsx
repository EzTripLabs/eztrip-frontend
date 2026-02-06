import { useNavigate } from '@tanstack/react-router'
import { BellIcon, EllipsisVerticalIcon, XIcon } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Drawer, DrawerClose, DrawerContent, DrawerHeader, DrawerTrigger } from '@/components/ui/drawer'
import { Separator } from '@/components/ui/separator'
import { useGetNotifications } from '@/hooks/actions/use-get-notifications'
import { cn } from '@/lib/utils'
import { type Notification, NotificationStatus, NotificationType } from '@/types/notification-types'
import { resolveMediaUrl } from '@/utils/resolve-media-url'
import { useHasVerticalScrollbar } from '@/utils/use-has-vertical-scrollbar'
import { InfiniteScroll } from '../infinite-scroll'
import { Item, ItemContent, ItemTitle } from '../ui/item'
import { Popover, PopoverContent, PopoverTrigger } from '../ui/popover'

type NotificationsDrawerProps = {
  tripId: string
}

export function NotificationsDrawer({ tripId }: NotificationsDrawerProps) {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { hasScrollbar, listRef } = useHasVerticalScrollbar()

  const [filter, setFilter] = useState<NotificationStatus | undefined>(NotificationStatus.Unread)

  const { notifications, unreadCount, fetchNextPage, hasNextPage, isLoading, isFetchingNextPage } = useGetNotifications(
    { tripId, status: filter, pageSize: 20 },
  )

  const handleMarkAllAsRead = () => {}

  const handleClick = (notification: Notification) => {
    switch (notification.type) {
      case NotificationType.TripAccessRequest:
        navigate({
          from: '/trips/$tripId',
          to: '/trips/$tripId/participants',
          params: ({ tripId }) => ({ tripId }),
          search: { showAccessRequests: true },
        })

        // TODO: Marcar como lida
        break

      default:
        break
    }
    // Navegar para o local devido
    // Marcar como lida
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

      <DrawerContent className="min-w-8/10 gap-4 py-6 px-4">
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
    <div className="py-2 flex items-center gap-2 border-b last:border-0" onClick={onClick}>
      <Avatar className="size-12 text-xs">
        <AvatarImage
          src={resolveMediaUrl(notification.visual?.actors?.[0]?.visual?.value)}
          alt={notification.visual?.actors?.[0]?.displayName}
        />

        <AvatarFallback>
          {notification.visual?.actors?.[0]?.displayName?.slice(0, 2).toLocaleUpperCase()}
        </AvatarFallback>
      </Avatar>

      <div>
        <p className="text-sm font-medium">{t(notification.title, notification.parameters)}</p>
        <p className="text-xs text-muted-foreground line-clamp-3">
          {t(notification.description, notification.parameters)}
        </p>
      </div>
    </div>
  )
}

import { useNavigate } from '@tanstack/react-router'
import {
  ArrowLeftIcon,
  BanknoteArrowDownIcon,
  CalendarDaysIcon,
  CalendarHeartIcon,
  ImagesIcon,
  ListTodoIcon,
  type LucideProps,
  MapPinIcon,
  UsersIcon,
} from 'lucide-react'
import type React from 'react'
import { useTranslation } from 'react-i18next'
import { NotificationsDrawer } from '@/components/notifications-drawer'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { resolveMediaUrl } from '@/utils/resolve-media-url'
import { useFormatDate } from '@/utils/use-format-date'
import type { useTripPageModel } from './page-model'

export const TripPageView = ({ userSummary, tripSummary, isTripLoading }: ReturnType<typeof useTripPageModel>) => {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { formatDate } = useFormatDate()

  if (!tripSummary) {
    return 'Trip not found'
  }

  if (isTripLoading) {
    return 'Trip is loading...'
  }

  const periodDisplayText = `${formatDate(tripSummary.startAt)} - ${formatDate(tripSummary.endAt)}`

  const navShortcuts = [
    {
      title: t('Participants'),
      icon: UsersIcon,
      onClick: () => navigate({ to: '/trips/$tripId/participants', params: { tripId: tripSummary.id } }),
    },
    { title: t('Events'), icon: CalendarHeartIcon, onClick: () => {} },
    { title: t('Expenses'), icon: BanknoteArrowDownIcon, onClick: () => {} },
    { title: t('Tasks'), icon: ListTodoIcon, onClick: () => {} },
    { title: t('Memories'), icon: ImagesIcon, onClick: () => {} },
  ]

  return (
    <div className="w-full h-full flex flex-col items-center overflow-y-hidden">
      <header className="h-16 px-4 py-2 w-full flex items-center justify-between border-b border-border">
        <div className="flex items-center gap-1">
          <button type="button" onClick={() => navigate({ to: '..' })}>
            <ArrowLeftIcon className="size-6" />
          </button>

          <h1 className="text-xl font-semibold">{t('Trips')}</h1>
        </div>

        <Avatar className="size-12 text-xs">
          <AvatarImage src={resolveMediaUrl(userSummary?.avatar.url)} alt={userSummary?.name} />

          <AvatarFallback style={{ backgroundColor: userSummary?.avatar.color }}>
            {userSummary?.avatar.initials}
          </AvatarFallback>
        </Avatar>
      </header>

      <section className="w-full px-4 py-2 flex flex-col gap-2 border-b border-border">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-lg truncate">{tripSummary.name}</h2>

          <NotificationsDrawer tripId={tripSummary.id} />
        </div>

        <div className="flex items-center gap-1">
          <CalendarDaysIcon className="size-4 text-muted-foreground" />

          <span className="text-xs text-muted-foreground">{periodDisplayText}</span>
        </div>

        <div className="flex items-center gap-1">
          <MapPinIcon className="size-4 text-muted-foreground" />

          <span className="text-xs text-muted-foreground">{tripSummary.destination}</span>
        </div>
      </section>

      <section className="w-full px-4 py-2 border-b border-border overflow-x-auto max-sm:scrollbar-hidden">
        <div className="w-max grid auto-cols-fr grid-flow-col gap-4">
          {navShortcuts.map(navShortcut => (
            <NavShortcut
              key={navShortcut.title}
              title={navShortcut.title}
              Icon={navShortcut.icon}
              onClick={navShortcut.onClick}
            />
          ))}
        </div>
      </section>
    </div>
  )
}

const NavShortcut = ({
  title,
  Icon,
  onClick,
}: {
  title: string
  Icon: React.ElementType<LucideProps>
  onClick: () => void
}) => {
  return (
    <button type="button" className="max-sm:flex-1 flex flex-col items-center gap-1" onClick={onClick}>
      <div className="p-3 bg-secondary rounded-full">
        <Icon className="size-6 text-primary" />
      </div>

      <span className="text-xs">{title}</span>
    </button>
  )
}

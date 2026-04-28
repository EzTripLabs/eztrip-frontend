import { useNavigate } from '@tanstack/react-router'
import {
  BackpackIcon,
  BanknoteArrowDownIcon,
  CalendarDaysIcon,
  CalendarHeartIcon,
  type LucideProps,
  MapPinIcon,
  SettingsIcon,
  UsersIcon,
} from 'lucide-react'
import type React from 'react'
import { useTranslation } from 'react-i18next'
import { NotificationsDrawer } from '@/components/notifications-drawer'
import { PageHeader } from '@/components/page-header'
import { Skeleton } from '@/components/ui/skeleton'
import { UserSettingsSheet } from '@/components/user-settings-sheet'
import { useFormatDate } from '@/hooks/helpers/use-format-date'
import { usePermissions } from '@/hooks/helpers/use-permissions'
import type { useTripPageModel } from './page-model'

export const TripPageView = ({
  userSummary,
  tripSummary,
  isTripLoading,
  changeLanguage,
  logout,
}: ReturnType<typeof useTripPageModel>) => {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { formatDate } = useFormatDate()
  const { isAdmin } = usePermissions({ tripId: tripSummary?.id ?? '' })

  if (isTripLoading) {
    return <TripPageLoading />
  }

  if (!tripSummary) {
    navigate({ to: '/trips/$tripId/not-found', params: params => params, from: '/trips/$tripId' })
    return
  }

  const periodDisplayText = `${formatDate(tripSummary.startAt)} - ${formatDate(tripSummary.endAt)}`

  const navShortcuts = [
    {
      title: t('Participants'),
      icon: UsersIcon,
      onClick: () =>
        navigate({
          to: '/trips/$tripId/participants',
          params: { tripId: tripSummary.id },
        }),
    },
    {
      title: t('Events'),
      icon: CalendarHeartIcon,
      onClick: () => navigate({ to: '/trips/$tripId/events', params: { tripId: tripSummary.id } }),
    },
    {
      title: t('Expenses'),
      icon: BanknoteArrowDownIcon,
      onClick: () =>
        navigate({
          to: '/trips/$tripId/expenses',
          params: { tripId: tripSummary.id },
        }),
    },
    {
      title: t('Packing list'),
      icon: BackpackIcon,
      onClick: () => navigate({ to: '/trips/$tripId/packing-list', params: { tripId: tripSummary.id } }),
    },
    {
      title: t('Settings'),
      icon: SettingsIcon,
      onClick: () => navigate({ to: '/trips/$tripId/settings', params: { tripId: tripSummary.id } }),
      hide: !isAdmin,
    },
  ]

  return (
    <div className="w-full h-full flex flex-col items-center overflow-y-hidden">
      <PageHeader
        rightComponent={
          <UserSettingsSheet
            userSummary={userSummary}
            changeLanguage={language => changeLanguage({ language })}
            logout={logout}
          />
        }
      />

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
          {navShortcuts
            .filter(ns => !ns.hide)
            .map(navShortcut => (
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

const TripPageLoading = () => {
  return (
    <div className="w-full h-full flex flex-col items-center overflow-y-hidden">
      <PageHeader rightComponent={<Skeleton className="size-12 rounded-full shrink-0" />} />

      <section className="w-full px-4 py-2 flex flex-col gap-2 border-b border-border">
        <div className="flex items-center justify-between gap-2">
          <Skeleton className="my-1.5 h-4 w-full max-w-7/10" />

          <Skeleton className="size-6 rounded shrink-0" />
        </div>

        <div className="flex items-center gap-1">
          <Skeleton className="size-4 rounded shrink-0" />

          <Skeleton className="h-2 w-full max-w-56" />
        </div>

        <div className="flex items-center gap-1">
          <Skeleton className="size-4 rounded shrink-0" />

          <Skeleton className="h-2 w-full max-w-64" />
        </div>
      </section>

      <section className="min-h-20 w-full px-4 py-2 border-b border-border overflow-x-auto max-sm:scrollbar-hidden">
        <div className="h-16 w-max grid auto-cols-fr grid-flow-col gap-6">
          {Array.from({ length: 6 }, (_, i) => (
            <div key={i.toString()} className="h-16 max-sm:flex-1 flex flex-col items-center gap-1">
              <Skeleton className="size-12 rounded-full shrink-0" />

              <Skeleton className="h-2 w-full max-w-12" />
            </div>
          ))}
        </div>
      </section>

      <section className="w-full px-4 py-4 flex flex-col gap-2 border-b border-border">
        <Skeleton className="h-44 w-full" />
      </section>

      <section className="w-full px-4 py-4 flex flex-col gap-2 border-b border-border">
        <Skeleton className="h-44 w-full" />
      </section>
    </div>
  )
}

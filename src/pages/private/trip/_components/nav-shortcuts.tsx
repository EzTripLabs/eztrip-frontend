import { useNavigate } from '@tanstack/react-router'
import { BackpackIcon, BanknoteArrowDownIcon, CalendarHeartIcon, SettingsIcon, UsersIcon } from 'lucide-react'
import { useTranslation } from 'react-i18next'

type NavShortcutsProps = {
  canAccessSettings: boolean
}

export const NavShortcuts = ({ canAccessSettings }: NavShortcutsProps) => {
  const { t } = useTranslation()

  const navigate = useNavigate()

  const navShortcuts = [
    {
      testId: 'trip-nav-shortcut-participants',
      title: t('Participants'),
      icon: UsersIcon,
      onClick: () =>
        navigate({
          to: '/trips/$tripId/participants',
          from: '/trips/$tripId',
          params: params => ({ tripId: params.tripId }),
        }),
    },
    {
      testId: 'trip-nav-shortcut-events',
      title: t('Events'),
      icon: CalendarHeartIcon,
      onClick: () =>
        navigate({
          to: '/trips/$tripId/events',
          from: '/trips/$tripId',
          params: params => ({ tripId: params.tripId }),
        }),
    },
    {
      testId: 'trip-nav-shortcut-expenses',
      title: t('Expenses'),
      icon: BanknoteArrowDownIcon,
      onClick: () =>
        navigate({
          to: '/trips/$tripId/expenses',
          from: '/trips/$tripId',
          params: params => ({ tripId: params.tripId }),
        }),
    },
    {
      testId: 'trip-nav-shortcut-packing-list',
      title: t('Packing list'),
      icon: BackpackIcon,
      onClick: () =>
        navigate({
          to: '/trips/$tripId/packing-list',
          from: '/trips/$tripId',
          params: params => ({ tripId: params.tripId }),
        }),
    },
    {
      testId: 'trip-nav-shortcut-settings',
      title: t('Settings'),
      icon: SettingsIcon,
      onClick: () =>
        navigate({
          to: '/trips/$tripId/settings',
          from: '/trips/$tripId',
          params: params => ({ tripId: params.tripId }),
        }),
      hide: !canAccessSettings,
    },
  ]

  return (
    <section className="w-full pb-2 max-md:overflow-x-auto max-md:scrollbar-hidden">
      <div
        className="max-md:w-max grid grid-flow-col auto-cols-fr gap-3 px-4 md:grid-flow-row md:grid-cols-5 md:w-full"
        data-testid="trip-nav-shortcuts"
      >
        {navShortcuts
          .filter(item => !item.hide)
          .map(({ title, icon: Icon, onClick, testId }) => (
            <button
              key={title}
              type="button"
              className="flex min-w-20 flex-col items-center gap-2 rounded-2xl bg-card px-3 py-3 text-center shadow-sm transition-colors hover:bg-secondary/60"
              onClick={onClick}
              data-testid={testId}
            >
              <div className="rounded-full bg-secondary p-3">
                <Icon className="size-5 text-primary" />
              </div>

              <span className="text-xs font-medium">{title}</span>
            </button>
          ))}
      </div>
    </section>
  )
}

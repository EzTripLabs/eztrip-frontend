import { MapPinnedIcon, PlaneIcon } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { EzTripIcon } from '@/components/eztrip-icon'
import { Button } from '@/components/ui/button'
import { UserSettingsSheet } from '@/components/user-settings-sheet'
import type { useTripsPageModel } from './page-model'

export const TripsPageView = ({ user, logout, trips, createTrip }: ReturnType<typeof useTripsPageModel>) => {
  const { t } = useTranslation()

  if (!user) {
    return null
  }

  return (
    <div className="h-full flex flex-col">
      <header className="p-2  flex items-center justify-between border-b border-border">
        <EzTripIcon className="h-12 w-30" />

        <UserSettingsSheet
          userSummary={{
            id: user.id,
            name: user.name,
            avatar: {
              url: '',
              initials: user.name
                .split(' ')
                .slice(0, 2)
                .map(p => p.charAt(0))
                .join(' ')
                .toUpperCase(),
              color: '#8B5CF6',
            },
          }}
          logout={logout}
        />
      </header>

      {trips.length === 0 && (
        <main className="flex-1 p-4 flex flex-col items-center justify-center gap-5" data-testid="trips-empty-state">
          <div className="size-[220px] flex items-center justify-center bg-muted rounded-full">
            <MapPinnedIcon className="size-[110px] text-muted-foreground stroke-1 shrink-0" />
          </div>

          <p className="text-base text-muted-foreground">{t('No trip planned')}</p>

          <Button type="button" className="w-75" onClick={createTrip} data-testid="plan-trip-button">
            <PlaneIcon />
            {t('Plan a trip')}
          </Button>
        </main>
      )}
    </div>
  )
}

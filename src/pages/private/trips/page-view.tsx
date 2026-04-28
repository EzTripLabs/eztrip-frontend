import { MapPinnedIcon, PlaneIcon } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { EzTripIcon } from '@/components/eztrip-icon'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import { UserSettingsSheet } from '@/components/user-settings-sheet'
import { useHasVerticalScrollbar } from '@/hooks/helpers/use-has-vertical-scrollbar'
import { cn } from '@/lib/utils'
import { TripCard } from './_components/trip-card'
import { type useTripsPageModel } from './page-model'

export const TripsPageView = ({
  userSummary,
  logout,
  trips,
  filteredTrips,
  isTripsPending,
  search,
  setSearch,
  createTrip,
  navigateToTrip,
  changeLanguage,
}: ReturnType<typeof useTripsPageModel>) => {
  const { t } = useTranslation()

  const { listRef, hasScrollbar } = useHasVerticalScrollbar()

  if (!userSummary) {
    return null
  }

  return (
    <div className="w-full h-full flex flex-col items-center overflow-y-hidden">
      <header className="py-2 px-4 w-full flex items-center justify-between border-b border-border">
        <EzTripIcon className="h-12 w-30" />

        <UserSettingsSheet
          userSummary={userSummary}
          changeLanguage={language => changeLanguage({ language })}
          logout={logout}
        />
      </header>

      {isTripsPending && (
        <div className="w-full p-4 grid grid-rows-[auto_1fr_auto] place-items-center gap-5 overflow-y-hidden">
          <Skeleton className="h-9 w-full" />

          <div className="w-full h-full flex flex-col gap-2 overflow-y-hidden">
            {[60, 70, 80, 90, 100].map(width => (
              <div key={width} className="min-h-32 w-full p-2 flex flex-col gap-2 rounded-sm">
                <Skeleton className="h-5 my-1 w-32" />

                <Skeleton className="h-4 w-72" />

                <Skeleton className="h-4 w-48" />

                <div className="flex -space-x-2">
                  <Skeleton className="size-6" />
                  <Skeleton className="size-6" />
                  <Skeleton className="size-6" />
                </div>
              </div>
            ))}
          </div>

          <Button type="button" className="w-75" onClick={createTrip}>
            <PlaneIcon />
            {t('Plan a trip')}
          </Button>
        </div>
      )}

      {!isTripsPending && trips.length === 0 && (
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

      {!isTripsPending && trips.length > 0 && (
        <main className="w-full md:max-w-180 p-4 grid grid-rows-[auto_1fr_auto] place-items-center gap-5 overflow-y-auto">
          <Input
            placeholder={t('Search trips...')}
            className="w-full"
            value={search}
            onChange={e => setSearch(e.currentTarget.value)}
            data-testid="search-trips-input"
          />

          {filteredTrips.length === 0 ? (
            <main className="flex-1 p-4 flex flex-col items-center justify-center gap-3" data-testid="trips-no-results">
              <div className="size-[220px] flex items-center justify-center bg-muted rounded-full">
                <MapPinnedIcon className="size-[110px] text-muted-foreground stroke-1 shrink-0" />
              </div>

              <p className="text-base text-muted-foreground">{t('No trips found')}</p>
            </main>
          ) : (
            <div
              ref={listRef}
              className={cn('w-full h-full flex flex-col gap-2 overflow-y-auto', hasScrollbar && 'pr-2')}
            >
              {filteredTrips.map(trip => (
                <TripCard key={trip.id} trip={trip} onClick={() => navigateToTrip(trip.id)} />
              ))}
            </div>
          )}

          <Button type="button" className="w-full max-w-75" onClick={createTrip} data-testid="plan-trip-button">
            <PlaneIcon />
            {t('Plan a trip')}
          </Button>
        </main>
      )}
    </div>
  )
}

import { Link } from '@tanstack/react-router'
import { MapPinnedIcon, MapPlusIcon } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { EzTripIcon } from '@/components/eztrip-icon'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import { UserSettingsSheet } from '@/components/user-settings-sheet'
import { useMediaQuery } from '@/hooks/helpers/use-media-query'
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
  changeLanguage,
}: ReturnType<typeof useTripsPageModel>) => {
  const { t } = useTranslation()

  const isDesktop = useMediaQuery('(min-width: 768px)')

  if (!userSummary) {
    return null
  }

  return (
    <div className="w-full h-full flex flex-col gap-4 items-center overflow-y-hidden">
      <header className="py-2 px-4 w-full flex items-center justify-between border-b border-border">
        <EzTripIcon className="h-12 w-30" />

        <UserSettingsSheet
          userSummary={userSummary}
          changeLanguage={language => changeLanguage({ language })}
          logout={logout}
        />
      </header>

      {isTripsPending && (
        <div className="w-full px-4 grid grid-rows-[auto_1fr_auto] place-items-center gap-5 overflow-y-hidden">
          <Skeleton className="h-9 w-full" />

          <div className="w-full h-full flex flex-col gap-2 overflow-y-hidden">
            {[60, 70, 80, 90, 100].map(width => (
              <div key={width} className="min-h-32 w-full p-2 flex flex-col gap-2 rounded-sm">
                <Skeleton className="h-5.5 my-1 w-32" />

                <Skeleton className="h-5 w-72" />

                <Skeleton className="h-5 w-48" />

                <div className="flex -space-x-2">
                  <Skeleton className="size-7" />
                  <Skeleton className="size-7" />
                  <Skeleton className="size-7" />
                  <Skeleton className="size-7" />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {!isTripsPending && trips.length === 0 && (
        <main className="flex-1 p-4 flex flex-col items-center justify-center gap-5" data-testid="trips-empty-state">
          <div className="size-55 flex items-center justify-center bg-muted rounded-full">
            <MapPinnedIcon className="size-27.5 text-muted-foreground stroke-1 shrink-0" />
          </div>

          <p className="text-base text-muted-foreground">{t('No trip planned')}</p>

          <Link to="/trips/create">
            <Button type="button" className="w-75" data-testid="plan-trip-button">
              <MapPlusIcon className="size-5 shrink-0" />
              {t('Plan a trip')}
            </Button>
          </Link>
        </main>
      )}

      {!isTripsPending && trips.length > 0 && (
        <main className="w-full max-w-6xl mx-auto px-4 flex flex-col gap-5 overflow-y-auto">
          <div className="flex flex-col gap-4 md:flex-row md:items-center">
            <Input
              placeholder={t('Search trips...')}
              className="w-full "
              value={search}
              onChange={e => setSearch(e.currentTarget.value)}
              data-testid="search-trips-input"
            />

            <Link to="/trips/create" className={cn(!isDesktop && 'fixed bottom-5 right-5')}>
              <Button
                type="button"
                size={isDesktop ? 'default' : 'icon-xl'}
                className="md:w-auto md:ml-auto shrink-0"
                data-testid="plan-trip-button"
              >
                <MapPlusIcon className="shrink-0" />
                {isDesktop && t('Plan a trip')}
              </Button>
            </Link>
          </div>

          {filteredTrips.length === 0 ? (
            <main
              className="flex-1 px-4 py-10 flex flex-col items-center justify-center gap-3"
              data-testid="trips-no-results"
            >
              <div className="size-55 flex items-center justify-center bg-muted rounded-full">
                <MapPinnedIcon className="size-27.5 text-muted-foreground stroke-1 shrink-0" />
              </div>

              <p className="text-base text-muted-foreground">{t('No trips found')}</p>
            </main>
          ) : (
            <div
              className={cn(
                'p-1 w-full grid grid-cols-1 gap-3 overflow-y-auto scrollbar-hidden pb-8',
                filteredTrips.length > 1 && 'md:grid-cols-2',
              )}
            >
              {filteredTrips.map(trip => (
                <div key={trip.id} className={cn(filteredTrips.length === 1 && 'md:max-w-lg')}>
                  <TripCard trip={trip} />
                </div>
              ))}
            </div>
          )}
        </main>
      )}
    </div>
  )
}

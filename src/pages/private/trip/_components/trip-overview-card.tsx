import { CalendarDaysIcon, MapPinIcon } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { NotificationsDrawer } from '@/components/notifications-drawer'
import { Badge } from '@/components/ui/badge'
import type { TripSummary } from '@/types/trip-types'

type TripOverviewCardProps = {
  tripSummary: TripSummary
  periodDisplayText: string
  remainingTimeLabel: string
}

export const TripOverviewCard = ({ tripSummary, periodDisplayText, remainingTimeLabel }: TripOverviewCardProps) => {
  const { t } = useTranslation()

  return (
    <section className="w-full px-4 pt-4 pb-3">
      <article className="w-full rounded-2xl bg-card p-4 shadow-sm" data-testid="trip-overview-card">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1 flex flex-col gap-2">
            <h2 className="text-lg font-semibold leading-tight md:text-xl" data-testid="trip-overview-title">
              {tripSummary.name}
            </h2>

            <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
              <MapPinIcon className="size-4 shrink-0" />
              <span className="truncate text-xs md:text-sm">{tripSummary.destination}</span>
            </div>

            <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
              <CalendarDaysIcon className="size-4 shrink-0" />
              <span className="text-xs md:text-sm">{periodDisplayText}</span>
            </div>

            <div className="mt-1 flex flex-wrap gap-2">
              <Badge variant="default" data-testid="trip-meta-participants">
                {tripSummary.participants.length} {t('Participants')}
              </Badge>

              <Badge variant="default" data-testid="trip-meta-remaining-time">
                {remainingTimeLabel}
              </Badge>
            </div>
          </div>

          <NotificationsDrawer tripId={tripSummary.id} />
        </div>
      </article>
    </section>
  )
}

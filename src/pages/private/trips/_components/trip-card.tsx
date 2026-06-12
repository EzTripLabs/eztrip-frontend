import { Link } from '@tanstack/react-router'
import { CalendarDaysIcon, MapPinIcon } from 'lucide-react'
import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { AppAvatar } from '@/components/avatar'
import { Badge } from '@/components/ui/badge'
import { useFormatDate } from '@/hooks/helpers/use-format-date'
import type { TripSummary } from '@/types/trip-types'
import { getRemainingTimeLabel } from '@/utils/get-remaining-time-label'

type TripCardProps = {
  trip: TripSummary
}

export const TripCard = ({ trip }: TripCardProps) => {
  const { t } = useTranslation()
  const { formatDate } = useFormatDate()

  const periodDisplayText = `${formatDate(trip.startAt)} - ${formatDate(trip.endAt)}`

  const remainingTimeLabel = useMemo(() => getRemainingTimeLabel(trip, t), [trip, t])

  return (
    <Link
      to="/trips/$tripId"
      params={{ tripId: trip.id }}
      className="w-full p-4 flex flex-col gap-2 bg-card border border-border rounded-xl shadow-md transition-all hover:ring-2 hover:ring-primary cursor-pointer"
    >
      <span className="text-lg font-semibold leading-tight">{trip.name}</span>

      <div className="flex items-start gap-1.5 text-muted-foreground">
        <CalendarDaysIcon className="size-5 shrink-0" />

        <span className="text-sm line-clamp-2">{periodDisplayText}</span>
      </div>

      <div className="flex items-start gap-1.5 text-muted-foreground">
        <MapPinIcon className="size-5 shrink-0" />

        <span className="text-sm line-clamp-2">{trip.destination}</span>
      </div>

      <div className="flex items-end gap-4">
        <div className="flex-1 flex -space-x-2 mt-1">
          {trip.participants.map(({ userId, avatar }) => (
            <AppAvatar key={userId} avatar={avatar} size="md" />
          ))}
        </div>

        <Badge variant="outline" data-testid="trip-meta-remaining-time">
          {remainingTimeLabel}
        </Badge>
      </div>
    </Link>
  )
}

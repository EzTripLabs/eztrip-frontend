import { Link } from '@tanstack/react-router'
import { CalendarDaysIcon, MapPinIcon } from 'lucide-react'
import { AppAvatar } from '@/components/avatar'
import { useFormatDate } from '@/hooks/helpers/use-format-date'
import type { TripSummary } from '@/types/trip-types'

type TripCardProps = {
  trip: TripSummary
}

export const TripCard = ({ trip }: TripCardProps) => {
  const { formatDate } = useFormatDate()

  const periodDisplayText = `${formatDate(trip.startAt)} - ${formatDate(trip.endAt)}`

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

      <div className="flex -space-x-2 mt-1">
        {trip.participants.map(({ userId, avatar }) => (
          <AppAvatar key={userId} avatar={avatar} size="md" />
        ))}
      </div>
    </Link>
  )
}

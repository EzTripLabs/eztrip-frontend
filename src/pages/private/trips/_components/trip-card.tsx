import { CalendarDaysIcon, MapPinIcon } from 'lucide-react'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { useFormatDate } from '@/hooks/helpers/use-format-date'
import type { TripSummary } from '@/types/trip-types'
import { resolveMediaUrl } from '@/utils/resolve-media-url'

type TripCardProps = {
  trip: TripSummary
  onClick: () => void
}

export const TripCard = ({ trip, onClick }: TripCardProps) => {
  const { formatDate } = useFormatDate()

  const periodDisplayText = `${formatDate(trip.startAt)} - ${formatDate(trip.endAt)}`

  return (
    <div className="w-full p-2 flex flex-col gap-2 bg-card rounded-sm" onClick={onClick}>
      <span className="text-lg">{trip.name}</span>

      <div className="flex items-center gap-1">
        <CalendarDaysIcon className="size-4 text-muted-foreground" />

        <span className="text-xs text-muted-foreground">{periodDisplayText}</span>
      </div>

      <div className="flex items-center gap-1">
        <MapPinIcon className="size-4 text-muted-foreground" />

        <span className="text-xs text-muted-foreground">{trip.destination}</span>
      </div>

      <div className="flex -space-x-2">
        {trip.participants.map(({ userId, avatar }) => (
          <Avatar key={userId} className="size-6 text-xs">
            <AvatarImage src={resolveMediaUrl(avatar.url)} alt={avatar.initials} />

            <AvatarFallback style={{ backgroundColor: avatar.color }}>{avatar.initials}</AvatarFallback>
          </Avatar>
        ))}
      </div>
    </div>
  )
}

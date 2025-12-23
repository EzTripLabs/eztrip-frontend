import { CalendarDaysIcon, MapPinIcon } from 'lucide-react'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import type { Trip } from '@/types/trip-types'
import type { Avatar as AvatarType } from '@/types/user-types'
import { useFormatDate } from '@/utils/use-format-date'

type TripCardProps = {
  trip: Trip
  onClick: () => void
}

export const TripCard = ({ trip, onClick }: TripCardProps) => {
  const { formatDate } = useFormatDate()

  const periodDisplayText = `${formatDate(trip.startAt)} - ${formatDate(trip.endAt)}`

  const avatars: AvatarType[] = [
    { initials: 'EN', color: '#8B5CF6', url: '' },
    { initials: 'EN', color: '#EC4899', url: '' },
    { initials: 'EN', color: '#6366F1', url: '' },
  ]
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
        {avatars.map(avatar => (
          <Avatar key={avatar.color} className="size-6 text-xs">
            <AvatarImage src={avatar.url} alt={avatar.initials} />

            <AvatarFallback style={{ backgroundColor: avatar.color }}>{avatar.initials}</AvatarFallback>
          </Avatar>
        ))}
      </div>
    </div>
  )
}

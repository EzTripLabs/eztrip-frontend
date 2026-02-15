import { useParams } from '@tanstack/react-router'
import { useGetTrip } from '@/hooks/actions/use-get-trip'
import type { UserSummary } from '@/types/user-types'

type UseTripPageModelProps = {
  userSummary: UserSummary | undefined
}

export const useTripPageModel = ({ userSummary }: UseTripPageModelProps) => {
  const { tripId } = useParams({ from: '/private/trips/$tripId' })

  const { tripSummary, isTripLoading } = useGetTrip({ tripId })

  return { userSummary, tripSummary, isTripLoading }
}

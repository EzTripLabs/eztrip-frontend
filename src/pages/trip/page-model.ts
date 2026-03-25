import { useQuery } from '@tanstack/react-query'
import { useParams } from '@tanstack/react-router'
import type { GetTripByIdService } from '@/services/trips'
import { QueryKeys } from '@/types/query-keys'
import type { UserSummary } from '@/types/user-types'

type UseTripPageModelProps = {
  userSummary: UserSummary | undefined

  // Services
  getTripByIdService: GetTripByIdService
}

export const useTripPageModel = ({ userSummary, getTripByIdService }: UseTripPageModelProps) => {
  const { tripId } = useParams({ from: '/private/trips/$tripId' })

  const { data: tripSummary, isLoading: isTripLoading } = useQuery({
    queryKey: [QueryKeys.GetTripById, tripId],
    queryFn: ({ signal }) => getTripByIdService(tripId, signal),
    enabled: !!tripId,
  })

  return { userSummary, tripSummary, isTripLoading }
}

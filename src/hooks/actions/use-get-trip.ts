import { useQuery } from '@tanstack/react-query'
import { getTripByIdService } from '@/services/trips'
import { QueryKeys } from '@/types/query-keys'

export const useGetTrip = ({ tripId }: { tripId: string }) => {
  const { data, isLoading } = useQuery({
    queryKey: [QueryKeys.GetTripById, tripId],
    queryFn: ({ signal }) => getTripByIdService(tripId, signal),
    enabled: !!tripId,
  })

  return {
    tripSummary: data,
    isTripLoading: isLoading,
  }
}

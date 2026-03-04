import { useQuery } from '@tanstack/react-query'
import { getPackingListService } from '@/services/packing-lists'
import { QueryKeys } from '@/types/query-keys'

export const useGetPackingList = ({ tripId }: { tripId: string }) => {
  const { data, isLoading } = useQuery({
    queryKey: [QueryKeys.GetPackingList, tripId],
    queryFn: ({ signal }) => getPackingListService(tripId, signal),
    enabled: !!tripId,
  })

  return {
    packingList: data,
    isPackingListLoading: isLoading,
  }
}

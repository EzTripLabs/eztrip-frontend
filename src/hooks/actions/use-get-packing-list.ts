import { useQuery } from '@tanstack/react-query'
import { getPackingListService } from '@/services/packing-lists'
import type { PackingList } from '@/types/packing.types'
import { QueryKeys } from '@/types/query-keys'

export const useGetPackingList = <T = PackingList>({
  tripId,
  select,
}: {
  tripId: string
  select?: (packingList: PackingList) => T
}) => {
  const { data, isLoading } = useQuery<PackingList, Error, T>({
    queryKey: [QueryKeys.GetPackingList, tripId],
    queryFn: ({ signal }) => getPackingListService(tripId, signal),
    select,
    staleTime: 0,
    enabled: !!tripId,
  })

  return {
    packingList: data,
    isPackingListLoading: isLoading,
  }
}

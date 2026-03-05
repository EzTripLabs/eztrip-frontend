import { useMutation } from '@tanstack/react-query'
import { type PatchPackingListServiceRequest, patchPackingListService } from '@/services/packing-lists'

type PatchPackingListMutationPayload = {
  tripId: string
  packingListId: string
  body: PatchPackingListServiceRequest
}

export const usePatchPackingList = () => {
  const mutation = useMutation({
    mutationFn: ({ tripId, packingListId, body }: PatchPackingListMutationPayload) =>
      patchPackingListService(tripId, packingListId, body),
  })

  return mutation
}

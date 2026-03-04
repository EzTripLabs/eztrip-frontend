import { useMutation } from '@tanstack/react-query'
import { type PatchPackingListServiceRequest, patchPackingListService } from '@/services/packing-lists'

type PatchPackingListMutationPayload = {
  packingListId: string
  body: PatchPackingListServiceRequest
}

export const usePatchPackingList = () => {
  const mutation = useMutation({
    mutationFn: ({ packingListId, body }: PatchPackingListMutationPayload) =>
      patchPackingListService(packingListId, body),
  })

  return mutation
}

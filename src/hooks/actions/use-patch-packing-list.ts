import { useMutation } from '@tanstack/react-query'
import { patchPackingListService } from '@/services/packing-lists'

export const usePatchPackingList = () => {
  const mutation = useMutation({
    mutationFn: patchPackingListService,
  })

  return mutation
}

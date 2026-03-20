import { getPackingListService, patchPackingListService } from '@/services/packing-lists'
import { getTripByIdService } from '@/services/trips'
import { usePackingViewModel } from './page-model'
import { PackingListPageView } from './page-view'

export function PackingPage() {
  const props = usePackingViewModel({
    getTripByIdService,
    getPackingListService,
    patchPackingListService,
  })

  return <PackingListPageView {...props} />
}

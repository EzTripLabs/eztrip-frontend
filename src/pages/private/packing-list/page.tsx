import { usePackingViewModel } from './page-model'
import { PackingListPageView } from './page-view'

export function PackingPage() {
  const props = usePackingViewModel()

  return <PackingListPageView {...props} />
}

import { useTripsPageModel } from './page-model'
import { TripsPageView } from './page-view'

export const TripsPage = () => {
  const props = useTripsPageModel()

  return <TripsPageView {...props} />
}

import { useTripPageModel } from './page-model'
import { TripPageView } from './page-view'

export const TripPage = () => {
  const props = useTripPageModel()

  return <TripPageView {...props} />
}

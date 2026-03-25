import { getTripByIdService } from '@/services/trips'
import { useAuthStore } from '@/stores/auth-store'
import { useTripPageModel } from './page-model'
import { TripPageView } from './page-view'

export const TripPage = () => {
  const { userSummary } = useAuthStore()

  const props = useTripPageModel({ userSummary, getTripByIdService })

  return <TripPageView {...props} />
}

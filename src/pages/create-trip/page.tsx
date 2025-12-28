import { createTripService } from '@/services/trips'
import { useCreateTripModel } from './page-model'
import { CreateTripPageView } from './page-view'

export const CreateTripPage = () => {
  const props = useCreateTripModel({ createTripService })

  return <CreateTripPageView {...props} />
}

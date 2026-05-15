import { useParams } from '@tanstack/react-router'
import { PermissionGuard } from '@/components/permission-guard'
import { getTripByIdService, updateTripService } from '@/services/trips'
import { useTripDetailsPageModel } from './page-model'
import { TripDetailsPageView } from './page-view'

export const TripDetailsSettingsPage = () => {
  const { tripId } = useParams({ from: '/private/trips/$tripId/settings/details' })

  const props = useTripDetailsPageModel({
    getTripByIdService,
    updateTripService,
  })

  return (
    <PermissionGuard
      tripId={tripId}
      requiredPermission="Trip.Edit"
      redirectOptions={{
        to: '/trips/$tripId/settings',
        params: { tripId },
      }}
    >
      <TripDetailsPageView {...props} />
    </PermissionGuard>
  )
}

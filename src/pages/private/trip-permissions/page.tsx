import { useParams } from '@tanstack/react-router'
import { PermissionGuard } from '@/components/permission-guard'
import { getTripByIdService, getTripPermissionsService, updateTripPermissionsService } from '@/services/trips'
import { useTripPermissionsPageModel } from './page-model'
import { TripPermissionsPageView } from './page-view'

export const TripPermissionsPage = () => {
  const { tripId } = useParams({ from: '/private/trips/$tripId/settings/permissions' })

  const props = useTripPermissionsPageModel({
    getTripByIdService,
    getTripPermissionsService,
    updateTripPermissionsService,
  })

  return (
    <PermissionGuard
      tripId={tripId}
      redirectOptions={{
        to: '/trips/$tripId/settings',
        params: { tripId },
      }}
    >
      <TripPermissionsPageView {...props} />
    </PermissionGuard>
  )
}

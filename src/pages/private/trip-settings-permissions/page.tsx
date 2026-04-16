import { useParams } from '@tanstack/react-router'
import { PermissionGuard } from '@/components/permission-guard'
import { getTripByIdService, getTripPermissionsService, updateTripPermissionsService } from '@/services/trips'
import { useTripSettingsPermissionsPageModel } from './page-model'
import { TripSettingsPermissionsPageView } from './page-view'

export const TripSettingsPermissionsPage = () => {
  const { tripId } = useParams({ from: '/private/trips/$tripId/settings/permissions' })

  const props = useTripSettingsPermissionsPageModel({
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
      <TripSettingsPermissionsPageView {...props} />
    </PermissionGuard>
  )
}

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
      requiredPermission="TripSettings.Manage"
      redirectTo={`/trips/${tripId}/settings`}
      title="Access denied"
      description="You no longer have permission to manage this trip."
      action="Back to settings"
    >
      <TripSettingsPermissionsPageView {...props} />
    </PermissionGuard>
  )
}

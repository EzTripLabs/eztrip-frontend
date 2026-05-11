import { useParams } from '@tanstack/react-router'
import { PermissionGuard } from '@/components/permission-guard'
import { deleteTripService, getTripByIdService } from '@/services/trips'
import { useTripSettingsPageModel } from './page-model'
import { TripSettingsPageView } from './page-view'

export const TripSettingsPage = () => {
  const { tripId } = useParams({ from: '/private/trips/$tripId/settings' })
  const props = useTripSettingsPageModel({
    getTripByIdService,
    deleteTripService,
  })

  return (
    <PermissionGuard
      tripId={tripId}
      requiredPermission="Trip.Edit"
      redirectOptions={{
        to: '/trips/$tripId',
        params: { tripId },
      }}
    >
      <TripSettingsPageView {...props} />
    </PermissionGuard>
  )
}

import { PermissionGuard } from '@/components/permission-guard'
import { getParticipantPermissionsService, updateParticipantPermissionsService } from '@/services/participants'
import { getTripByIdService } from '@/services/trips'
import { useParticipantPermissionsPageModel } from './page-model'
import { ParticipantPermissionsPageView } from './page-view'

export const ParticipantPermissionsPage = () => {
  const props = useParticipantPermissionsPageModel({
    getTripByIdService,
    getParticipantPermissionsService,
    updateParticipantPermissionsService,
  })

  return (
    <PermissionGuard
      tripId={props.tripId}
      redirectOptions={{
        to: '/trips/$tripId/participants',
        params: { tripId: props.tripId },
      }}
    >
      <ParticipantPermissionsPageView {...props} />
    </PermissionGuard>
  )
}

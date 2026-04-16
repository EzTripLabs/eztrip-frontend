import { PermissionGuard } from '@/components/permission-guard'
import { getParticipantPermissionsService, updateParticipantPermissionsService } from '@/services/participants'
import { getTripByIdService } from '@/services/trips'
import { useParticipantSettingsPageModel } from './page-model'
import { ParticipantSettingsPageView } from './page-view'

export const ParticipantSettingsPage = () => {
  const props = useParticipantSettingsPageModel({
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
      <ParticipantSettingsPageView {...props} />
    </PermissionGuard>
  )
}

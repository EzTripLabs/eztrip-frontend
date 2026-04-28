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
      tripId={props?.tripSummary?.id ?? ''}
      redirectOptions={{
        to: '/trips/$tripId/participants',
        params: true,
        from: '/trips/$tripId/participants/$participantId/permissions',
      }}
    >
      <ParticipantPermissionsPageView {...props} />
    </PermissionGuard>
  )
}

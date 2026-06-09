import { useParams } from '@tanstack/react-router'
import { PermissionGuard } from '@/components/permission-guard'
import { getParticipantPermissionsService, updateParticipantPermissionsService } from '@/services/participants'
import { getTripByIdService } from '@/services/trips'
import { useParticipantPermissionsPageModel } from './page-model'
import { ParticipantPermissionsPageView } from './page-view'

export const ParticipantPermissionsPage = () => {
  const { tripId } = useParams({ from: '/private/trips/$tripId/participants/$participantId/permissions' })

  const props = useParticipantPermissionsPageModel({
    getTripByIdService,
    getParticipantPermissionsService,
    updateParticipantPermissionsService,
  })

  return (
    <PermissionGuard
      tripId={tripId}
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

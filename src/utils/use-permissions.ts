import { useGetParticipantPermissions } from '@/hooks/actions/use-get-participant-permissions'
import { useAuthStore } from '@/stores/auth-store'
import type { PermissionKey } from '@/types/permissions-types'

export const usePermissions = ({ tripId }: { tripId: string }) => {
  const participantId = useAuthStore(selector => selector.userSummary?.id ?? '')

  const { isAdmin, permissions } = useGetParticipantPermissions({ tripId, participantId })

  const hasPermission = (targetPermission: PermissionKey) => {
    if (isAdmin) {
      return true
    }

    return permissions?.[targetPermission] === 'true'
  }

  const hasAnyPermission = (targetPermissions: PermissionKey[]) => {
    return targetPermissions.some(tp => hasPermission(tp))
  }

  const hasAllPermission = (targetPermissions: PermissionKey[]) => {
    return targetPermissions.every(tp => hasPermission(tp))
  }

  return {
    isAdmin,
    hasPermission,
    hasAnyPermission,
    hasAllPermission,
  }
}

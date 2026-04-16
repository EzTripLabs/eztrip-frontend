import { useQuery } from '@tanstack/react-query'
import { getTripPermissionsService } from '@/services/trips'
import { type PermissionRecord } from '@/types/permissions-types'
import { QueryKeys } from '@/types/query-keys'

export const useGetTripPermissions = ({ tripId }: { tripId: string }) => {
  const { data, isLoading } = useQuery({
    queryKey: [QueryKeys.GetTripPermissions, tripId],
    queryFn: ({ signal }) => getTripPermissionsService(tripId, signal),
    enabled: !!tripId,
  })

  const permissions = Object.fromEntries(
    (data?.permissions ?? []).map(permission => [permission.module, permission.value]),
  ) as PermissionRecord

  return {
    permissions,
    isTripPermissionsLoading: isLoading,
  }
}

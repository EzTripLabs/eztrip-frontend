import { useQuery } from '@tanstack/react-query'
import { useEffect } from 'react'
import { type GetParticipantPermissionsResponse, getParticipantPermissionsService } from '@/services/participants'
import { browserStorage } from '@/stores/browser-storage'
import { QueryKeys } from '@/types/query-keys'

export const useGetParticipantPermissions = ({ tripId, participantId }: { tripId: string; participantId: string }) => {
  const { data, isLoading } = useQuery({
    queryKey: [QueryKeys.GetParticipantPermissions, tripId, participantId],
    queryFn: ({ signal }) => getParticipantPermissionsService({ tripId, participantId }, signal),
    enabled: !!tripId && !!participantId,
  })

  // biome-ignore lint/correctness/useExhaustiveDependencies(tripId): deve executar apenas com a mudança nos dados da query
  useEffect(() => {
    if (data) {
      browserStorage.set(`trip:${tripId}:permissions`, data)
    }
  }, [data])

  const result = data ?? browserStorage.get<GetParticipantPermissionsResponse>(`trip:${tripId}:permissions`)

  return {
    isAdmin: result?.isAdmin ?? false,
    permissions: result?.permissions,
    isPermissionsLoading: isLoading,
  }
}

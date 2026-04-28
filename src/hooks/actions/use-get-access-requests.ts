import { useQuery } from '@tanstack/react-query'
import { useEffect } from 'react'
import { useErrorHandler } from '@/hooks/helpers/use-error-handler'
import { getAccessRequestsService } from '@/services/access-requests'
import { QueryKeys } from '@/types/query-keys'

type UseGetAccessRequestsProps = {
  tripId: string
}

export const useGetAccessRequests = ({ tripId }: UseGetAccessRequestsProps) => {
  const { errorHandler } = useErrorHandler()

  const { data, isLoading, error, isError } = useQuery({
    queryKey: [QueryKeys.GetAccessRequests, tripId],
    queryFn: () => getAccessRequestsService({ tripId }),
    enabled: !!tripId,
    staleTime: 1000 * 60 * 5,
  })

  useEffect(() => {
    if (isError) {
      errorHandler(error)
    }
  }, [error, isError, errorHandler])

  return {
    accessRequests: data ?? [],
    isLoading,
  }
}

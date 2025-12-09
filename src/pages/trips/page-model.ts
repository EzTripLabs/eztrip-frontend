import { useMutation, useQuery } from '@tanstack/react-query'
import { useNavigate } from '@tanstack/react-router'
import { type LogoutService } from '@/services/auth'
import type { GetTripsService } from '@/services/trips'
import { QueryKeys } from '@/types/query-keys'
import type { UserSummary } from '@/types/user-types'
import { useErrorHandler } from '@/utils/use-error-handler'

type UseTripsPageModelProps = {
  userSummary: UserSummary
  getTripsService: GetTripsService
  logoutService: LogoutService
  clearAuthState: () => void
}

export const useTripsPageModel = ({
  userSummary,
  getTripsService,
  logoutService,
  clearAuthState,
}: UseTripsPageModelProps) => {
  const navigate = useNavigate()
  const { errorHandler } = useErrorHandler()

  const { mutateAsync, isPending } = useMutation({
    mutationFn: logoutService,
    onMutate: () => {
      navigate({ to: '/login' })
      clearAuthState()
    },
    onError: errorHandler,
  })

  const { data } = useQuery({
    queryKey: [QueryKeys.GetTrips],
    queryFn: getTripsService,
  })

  const createTrip = () => navigate({ to: '/create-trip' })

  const navigateToTrip = () => navigate({ to: '/create-trip' })

  return {
    userSummary,
    logout: mutateAsync,
    trips: data ?? [],
    createTrip,
    navigateToTrip,
    isPending,
  }
}

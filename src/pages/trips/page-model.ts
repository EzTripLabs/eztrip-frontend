import { useMutation } from '@tanstack/react-query'
import { useNavigate } from '@tanstack/react-router'
import { logoutService } from '@/services/auth'
import { useAuthStore } from '@/stores/auth-store'
import { useErrorHandler } from '@/utils/use-error-handler'

export const useTripsPageModel = () => {
  const navigate = useNavigate()
  const { user, logout } = useAuthStore()
  const { errorHandler } = useErrorHandler()

  const { mutateAsync, isPending } = useMutation({
    mutationFn: logoutService,
    onMutate: () => {
      navigate({ to: '/login' })
      logout()
    },
    onError: errorHandler,
  })

  const createTrip = () => navigate({ to: '/create-trip' })

  const navigateToTrip = () => navigate({ to: '/create-trip' })

  return {
    user,
    logout: mutateAsync,
    trips: [],
    createTrip,
    navigateToTrip,
    isPending,
  }
}

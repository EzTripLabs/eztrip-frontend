import { useMutation, useQuery } from '@tanstack/react-query'
import { useNavigate, useParams } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { useErrorHandler } from '@/hooks/helpers/use-error-handler'
import { type LogoutService } from '@/services/auth'
import type { GetTripByIdService } from '@/services/trips'
import type { ChangeLanguageService } from '@/services/users'
import { QueryKeys } from '@/types/query-keys'
import type { UserSummary } from '@/types/user-types'

type UseTripPageModelProps = {
  userSummary: UserSummary

  // Services
  getTripByIdService: GetTripByIdService
  changeLanguageService: ChangeLanguageService
  changeLanguageState: (language: string) => void
  logoutService: LogoutService
  clearAuthState: () => void
}

export const useTripPageModel = ({
  userSummary,
  getTripByIdService,
  changeLanguageService,
  changeLanguageState,
  logoutService,
  clearAuthState,
}: UseTripPageModelProps) => {
  const navigate = useNavigate()
  const { i18n } = useTranslation()
  const { errorHandler } = useErrorHandler()

  const { tripId } = useParams({ from: '/private/trips/$tripId' })

  const { data: tripSummary, isLoading: isTripLoading } = useQuery({
    queryKey: [QueryKeys.GetTripById, tripId],
    queryFn: ({ signal }) => getTripByIdService(tripId, signal),
    enabled: !!tripId,
  })

  const { mutateAsync: logout } = useMutation({
    mutationFn: logoutService,
    onMutate: () => {
      clearAuthState()
      navigate({ to: '/login' })
    },
    onError: errorHandler,
  })

  const { mutateAsync: changeLanguage } = useMutation({
    mutationFn: changeLanguageService,
    onMutate: variables => {
      i18n.changeLanguage(variables.language)
      changeLanguageState(variables.language)
    },
    onError: errorHandler,
  })

  return { userSummary, tripSummary, isTripLoading, changeLanguage, logout }
}

import { useMutation, useQuery } from '@tanstack/react-query'
import { useNavigate } from '@tanstack/react-router'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useErrorHandler } from '@/hooks/helpers/use-error-handler'
import { useSearchItems } from '@/hooks/helpers/use-search-items'
import { type LogoutService } from '@/services/auth'
import type { GetTripsService } from '@/services/trips'
import type { ChangeLanguageService } from '@/services/users'
import { QueryKeys } from '@/types/query-keys'
import type { UserSummary } from '@/types/user-types'

type UseTripsPageModelProps = {
  userSummary: UserSummary
  getTripsService: GetTripsService
  changeLanguageService: ChangeLanguageService
  changeLanguageState: (language: string) => void
  logoutService: LogoutService
  clearAuthState: () => void
}

export const useTripsPageModel = ({
  userSummary,
  getTripsService,
  changeLanguageService,
  changeLanguageState,
  logoutService,
  clearAuthState,
}: UseTripsPageModelProps) => {
  const navigate = useNavigate()
  const { i18n } = useTranslation()
  const { errorHandler } = useErrorHandler()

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

  const { data: trips, isPending: isTripsPending } = useQuery({
    queryKey: [QueryKeys.GetTrips],
    queryFn: ({ signal }) => getTripsService(signal),
  })

  const createTrip = () => navigate({ to: '/trips/create' })

  const navigateToTrip = (tripId: string) => navigate({ to: '/trips/$tripId', params: { tripId } })

  const [search, setSearch] = useState('')

  const { filteredItems } = useSearchItems({
    search: search,
    items: trips ?? [],
    extractors: [
      trip => trip.name,
      trip => trip.destination,
      trip => new Date(trip.startAt).toLocaleDateString(),
      trip => new Date(trip.endAt).toLocaleDateString(),
    ],
  })

  return {
    userSummary,
    logout,
    trips: trips ?? [],
    filteredTrips: filteredItems,
    isTripsPending,
    search,
    setSearch,
    createTrip,
    navigateToTrip,
    changeLanguage,
  }
}

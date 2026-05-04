import { logoutService } from '@/services/auth'
import { generateEventsService, getEventsService } from '@/services/event'
import { getExpensesService } from '@/services/expenses'
import { getPackingListService } from '@/services/packing-lists'
import { getTripByIdService } from '@/services/trips'
import { changeLanguageService } from '@/services/users'
import { useAuthStore } from '@/stores/auth-store'
import type { UserSummary } from '@/types/user-types'
import { useTripPageModel } from './page-model'
import { TripPageView } from './page-view'

export const TripPage = () => {
  const { userSummary, clearAuthState, changeLanguageState } = useAuthStore()

  const props = useTripPageModel({
    userSummary: userSummary as UserSummary,
    getTripByIdService,
    getExpensesService,
    getEventsService,
    getPackingListService,
    generateEventsService,
    changeLanguageService,
    changeLanguageState,
    logoutService,
    clearAuthState,
  })

  return <TripPageView {...props} />
}

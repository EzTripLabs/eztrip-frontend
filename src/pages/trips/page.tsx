import { logoutService } from '@/services/auth'
import { getTripsService } from '@/services/trips'
import { useAuthStore } from '@/stores/auth-store'
import type { UserSummary } from '@/types/user-types'
import { useTripsPageModel } from './page-model'
import { TripsPageView } from './page-view'
export const TripsPage = () => {
  const { userSummary, clearAuthState } = useAuthStore()

  const props = useTripsPageModel({
    userSummary: userSummary as UserSummary,
    getTripsService,
    logoutService,
    clearAuthState,
  })

  return <TripsPageView {...props} />
}

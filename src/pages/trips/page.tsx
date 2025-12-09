import { logoutService } from '@/services/auth'
import { getTripsService } from '@/services/trips'
import { useAuthStore } from '@/stores/auth-store'
import type { User } from '@/types/user-types'
import { useTripsPageModel } from './page-model'
import { TripsPageView } from './page-view'
export const TripsPage = () => {
  const { user, clearAuthState } = useAuthStore()

  const props = useTripsPageModel({
    user: user as User,
    getTripsService,
    logoutService,
    clearAuthState,
  })

  return <TripsPageView {...props} />
}

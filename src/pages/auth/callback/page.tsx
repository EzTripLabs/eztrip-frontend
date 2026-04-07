import { refreshService } from '@/services/auth'
import { useAuthCallbackPageModel } from './page-model'
import { AuthCallbackPageView } from './page-view'

export const AuthCallbackPage = () => {
  useAuthCallbackPageModel({ refreshService })

  return <AuthCallbackPageView />
}

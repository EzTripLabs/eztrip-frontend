import { redirectToGoogleSignInService, registerService } from '@/services/auth'
import { useRegisterPageModel } from './page-model'
import { RegisterPageView } from './page-view'

export const RegisterPage = () => {
  const props = useRegisterPageModel({ registerService, redirectToGoogleSignInService })

  return <RegisterPageView {...props} />
}

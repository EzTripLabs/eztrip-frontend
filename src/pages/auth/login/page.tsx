import { loginService, redirectToGoogleSignInService } from '@/services/auth'
import { useLoginPageModel } from './page-model'
import { LoginPageView } from './page-view'

export const LoginPage = () => {
  const props = useLoginPageModel({ loginService, redirectToGoogleSignInService: redirectToGoogleSignInService })

  return <LoginPageView {...props} />
}

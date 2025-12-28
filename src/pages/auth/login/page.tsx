import { loginService } from '@/services/auth'
import { useLoginPageModel } from './page-model'
import { LoginPageView } from './page-view'

export const LoginPage = () => {
  const props = useLoginPageModel({ loginService })

  return <LoginPageView {...props} />
}

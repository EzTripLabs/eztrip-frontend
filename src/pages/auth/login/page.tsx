import { loginService } from '@/services/auth'
import { useLoginPageModel } from './page-model'
import { LoginPageView } from './page-view'

// TODO: Gerar testes automatizados para esse cara usando o Vitest
export const LoginPage = () => {
  const props = useLoginPageModel({ loginService })

  return <LoginPageView {...props} />
}

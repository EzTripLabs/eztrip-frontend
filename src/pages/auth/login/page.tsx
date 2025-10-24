import { useLoginPageModel } from './page.model'
import { LoginPageView } from './page.view'

export const LoginPage = () => {
  const props = useLoginPageModel()

  return LoginPageView(props)
}

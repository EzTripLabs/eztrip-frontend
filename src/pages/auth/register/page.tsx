import { useRegisterPageModel } from './page.model'
import { RegisterPageView } from './page.view'

export const RegisterPage = () => {
  const props = useRegisterPageModel()

  return RegisterPageView(props)
}

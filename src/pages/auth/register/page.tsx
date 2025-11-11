import { useRegisterPageModel } from './page.model'
import { RegisterPageView } from './page.view'
import { registerService } from '@/services/auth'

export const RegisterPage = () => {
  const props = useRegisterPageModel({ registerService })

  return RegisterPageView(props)
}

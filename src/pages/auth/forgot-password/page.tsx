import { forgotPasswordService } from '@/services/auth'
import { useForgotPasswordPageModel } from './page-model'
import { ForgotPasswordPageView } from './page-view'

export const ForgotPasswordPage = () => {
  const props = useForgotPasswordPageModel({ forgotPasswordService })

  return <ForgotPasswordPageView {...props} />
}

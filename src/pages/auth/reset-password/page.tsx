import { resetPasswordService } from '@/services/auth'
import { useResetPasswordPageModel } from './page-model'
import { ResetPasswordPageView } from './page-view'

export const ResetPasswordPage = () => {
  const props = useResetPasswordPageModel({ resetPasswordService })

  return <ResetPasswordPageView {...props} />
}

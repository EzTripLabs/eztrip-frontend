import { confirmEmailService, resendVerificationEmailService } from '@/services/auth'
import { useVerifyEmailPageModel } from './page-model'
import { VerifyEmailPageView } from './page-view'

export const VerifyEmailPage = () => {
  const props = useVerifyEmailPageModel({ confirmEmailService, resendVerificationEmailService })

  return <VerifyEmailPageView {...props} />
}

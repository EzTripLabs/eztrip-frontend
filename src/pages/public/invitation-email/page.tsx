import { acceptEmailInvitationService, validateEmailInvitationService } from '@/services/email-invitations'
import { useAuthStore } from '@/stores/auth-store'
import { useInvitationEmailPageModel } from './page-model'
import { InvitationEmailPageView } from './page-view'

export const InvitationEmailPage = () => {
  const { userSummary } = useAuthStore()

  const props = useInvitationEmailPageModel({
    userSummary,
    validateEmailInvitationService,
    acceptEmailInvitationService,
  })

  return <InvitationEmailPageView {...props} />
}

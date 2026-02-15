import { requestAccessService, validateInvitationLinkService } from '@/services/invitation-links'
import { useAuthStore } from '@/stores/auth-store'
import { useInvitationPageModel } from './page-model'
import { InvitationPageView } from './page-view'

export const InvitationPage = () => {
  const { userSummary } = useAuthStore()

  const props = useInvitationPageModel({ userSummary, validateInvitationLinkService, requestAccessService })

  return <InvitationPageView {...props} />
}

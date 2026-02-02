import { generateInvitationLinkService } from '@/services/trip-invitations'
import { useAuthStore } from '@/stores/auth-store'
import { useParticipantsPageModel } from './page-model'
import { ParticipantsPageView } from './page-view'

export const ParticipantsPage = () => {
  const { userSummary } = useAuthStore()

  const props = useParticipantsPageModel({ userSummary, generateInvitationLinkService })

  return <ParticipantsPageView {...props} />
}

import { generateInvitationLinkService } from '@/services/trip-invitations'
import { useParticipantsPageModel } from './page-model'
import { ParticipantsPageView } from './page-view'

export const ParticipantsPage = () => {
  const props = useParticipantsPageModel({ generateInvitationLinkService })

  return <ParticipantsPageView {...props} />
}

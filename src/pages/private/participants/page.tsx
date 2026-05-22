import {
  getEmailInvitationsService,
  revokeEmailInvitationService,
  sendEmailInvitationsService,
} from '@/services/email-invitations'
import { removeParticipantService } from '@/services/participants'
import { generateInvitationLinkService } from '@/services/trip-invitations'
import { getTripByIdService } from '@/services/trips'
import { useAuthStore } from '@/stores/auth-store'
import { useParticipantsPageModel } from './page-model'
import { ParticipantsPageView } from './page-view'

export const ParticipantsPage = () => {
  const { userSummary } = useAuthStore()

  const props = useParticipantsPageModel({
    userSummary,
    getTripByIdService,
    generateInvitationLinkService,
    removeParticipantService,
  })

  return (
    <ParticipantsPageView
      {...props}
      sendEmailInvitationsService={sendEmailInvitationsService}
      getEmailInvitationsService={getEmailInvitationsService}
      revokeEmailInvitationService={revokeEmailInvitationService}
    />
  )
}

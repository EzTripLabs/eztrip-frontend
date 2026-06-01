import type {
  GetEmailInvitationsService,
  RevokeEmailInvitationService,
  SendEmailInvitationsService,
} from '@/services/email-invitations'
import { useEmailInvitationDrawerModel } from './drawer-model'
import { EmailInvitationDrawerView } from './drawer-view'

type EmailInvitationDrawerProps = {
  children: React.ReactNode
  tripId: string
  sendEmailInvitationsService: SendEmailInvitationsService
  getEmailInvitationsService: GetEmailInvitationsService
  revokeEmailInvitationService: RevokeEmailInvitationService
}

export const EmailInvitationDrawer = ({
  children,
  tripId,
  sendEmailInvitationsService,
  getEmailInvitationsService,
  revokeEmailInvitationService,
}: EmailInvitationDrawerProps) => {
  const props = useEmailInvitationDrawerModel({
    tripId,
    sendEmailInvitationsService,
    getEmailInvitationsService,
    revokeEmailInvitationService,
  })

  return <EmailInvitationDrawerView {...props}>{children}</EmailInvitationDrawerView>
}

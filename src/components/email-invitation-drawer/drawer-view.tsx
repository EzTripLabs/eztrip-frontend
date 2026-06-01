import { EllipsisVerticalIcon, MailIcon, SendIcon, UserXIcon } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import { Drawer, DrawerContent, DrawerDescription, DrawerTitle, DrawerTrigger } from '@/components/ui/drawer'
import { Skeleton } from '@/components/ui/skeleton'
import { Spinner } from '@/components/ui/spinner'
import { EmailListManager } from '../email-list-manager'
import { Item, ItemContent, ItemMedia, ItemTitle } from '../ui/item'
import { Popover, PopoverContent, PopoverTrigger } from '../ui/popover'
import { Separator } from '../ui/separator'
import type { useEmailInvitationDrawerModel } from './drawer-model'

type EmailInvitationDrawerViewProps = ReturnType<typeof useEmailInvitationDrawerModel> & {
  children: React.ReactNode
}

const daysUntilExpiration = (expiresAt: string) => {
  const now = new Date()
  const expires = new Date(expiresAt)
  const diffMs = expires.getTime() - now.getTime()
  const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24))
  return diffDays
}

export const EmailInvitationDrawerView = ({
  isLoadingInvitations,
  emails,
  resultMessage,
  isSending,
  pendingInvitations,
  setEmails,
  sendInvitations,
  revokeEmailInvitation,

  children,
}: EmailInvitationDrawerViewProps) => {
  const { t } = useTranslation()

  return (
    <Drawer>
      <DrawerTrigger asChild>{children}</DrawerTrigger>

      <DrawerContent className="flex flex-col items-center">
        <div className="w-full px-4 py-5 flex flex-col items-center gap-4 overflow-y-auto">
          <DrawerTitle className="text-2xl font-normal">{t('Invite by email')}</DrawerTitle>

          <DrawerDescription className="max-w-68 text-center text-xs text-muted-foreground">
            {t('Enter the email addresses of the people you want to invite. They will receive an invitation by email.')}
          </DrawerDescription>

          <EmailListManager
            invitedEmails={pendingInvitations?.map(pi => pi.email)}
            selectedEmails={emails}
            onChange={setEmails}
          />

          {resultMessage && (
            <p className="text-sm text-muted-foreground text-center" data-testid="result-message">
              {resultMessage}
            </p>
          )}

          {emails.length > 0 && (
            <Button
              className="w-full"
              onClick={sendInvitations}
              disabled={emails.length === 0 || isSending}
              data-testid="send-invitations-button"
            >
              {isSending ? <Spinner className="size-5" /> : <SendIcon className="size-5" />}
              {isSending ? t('Sending...') : t('Send invitations')}
            </Button>
          )}

          <Separator />

          {isLoadingInvitations && (
            <div className="w-full space-y-2">
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-12 w-full" />
            </div>
          )}

          {pendingInvitations && pendingInvitations.length > 0 && (
            <div className="w-full" data-testid="pending-invitations">
              <h2 className="text-sm font-medium mb-2">{t('Pending invitations')}</h2>
              <div className="flex flex-col gap-2">
                {pendingInvitations.map(invitation => {
                  const daysLeft = daysUntilExpiration(invitation.expiresAt)

                  return (
                    <div
                      key={invitation.id}
                      className="flex gap-2 p-3 rounded-lg border border-border"
                      data-testid={`pending-invitation-${invitation.id}`}
                    >
                      <MailIcon className="size-5 text-foreground shrink-0" />

                      <div className="-mt-0.5 flex flex-col gap-0.5 min-w-0">
                        <span className="text-sm truncate">{invitation.email}</span>
                        <span className="text-xs text-muted-foreground">
                          {daysLeft <= 0 ? t('Expires today') : t('Expires in {{days}} days', { days: daysLeft })}
                        </span>
                      </div>

                      <Popover>
                        <PopoverTrigger asChild>
                          <Button variant="ghost" size="icon-sm" className="ml-auto">
                            <EllipsisVerticalIcon />
                          </Button>
                        </PopoverTrigger>

                        <PopoverContent align="end" className="p-0 max-w-max">
                          <Item onClick={() => revokeEmailInvitation(invitation.id)}>
                            <ItemMedia>
                              <UserXIcon className="size-5" />
                            </ItemMedia>

                            <ItemContent>
                              <ItemTitle>{t('Revoke invitation')}</ItemTitle>
                            </ItemContent>
                          </Item>
                        </PopoverContent>
                      </Popover>
                    </div>
                  )
                })}
              </div>
            </div>
          )}

          {pendingInvitations && pendingInvitations.length === 0 && !isLoadingInvitations && (
            <p className="text-sm text-muted-foreground" data-testid="no-pending">
              {t('No pending invitations')}
            </p>
          )}
        </div>
      </DrawerContent>
    </Drawer>
  )
}

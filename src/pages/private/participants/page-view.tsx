import { PopoverClose, PopoverContent } from '@radix-ui/react-popover'
import { useNavigate, useSearch } from '@tanstack/react-router'
import { EllipsisVerticalIcon, Settings2Icon, ShareIcon, UserXIcon } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { AccessRequestsDrawer } from '@/components/access-requests-drawer'
import { PageHeader } from '@/components/page-header'
import { ShareInvitationLinkDrawer } from '@/components/share-invitation-link-drawer'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Item, ItemContent, ItemMedia, ItemTitle } from '@/components/ui/item'
import { Popover, PopoverTrigger } from '@/components/ui/popover'
import { usePermissions } from '@/hooks/helpers/use-permissions'
import type { ParticipantSummary } from '@/types/participant-types'
import { resolveMediaUrl } from '@/utils/resolve-media-url'
import type { useParticipantsPageModel } from './page-model'

export const ParticipantsPageView = ({
  tripSummary,
  isTripLoading,
  userSummary,
  invitationLink,
  isInvitationLinkLoading,
  onShareInvitationLinkDrawerOpenChange,
  copyInvitationLink,
  shareInvitationLink,
  participants,
  removeParticipant,
  openParticipantPermissions,
}: ReturnType<typeof useParticipantsPageModel>) => {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { showAccessRequests } = useSearch({ from: '/private/trips/$tripId/participants' })

  const isCurrentUser = (userId: string) => userId === userSummary?.id

  const { isAdmin, hasPermission } = usePermissions({ tripId: tripSummary?.id ?? '' })

  const canManageParticipants = isAdmin

  if (!tripSummary && !isTripLoading) {
    navigate({ to: '/trips/$tripId/not-found', params: params => params, from: '/trips/$tripId/participants' })
    return
  }

  return (
    <div className="w-full h-full flex flex-col items-center overflow-y-hidden">
      <PageHeader title={t('Participants')} />

      <main className="w-full p-4 flex flex-col gap-4">
        {hasPermission('Invitations.InviteOtherParticipants') && (
          <section className="flex flex-col items-center gap-2">
            <h2 className="text-base">{t('Invite people on the trip')}</h2>

            <ShareInvitationLinkDrawer
              invitationLink={invitationLink}
              isInvitationLinkLoading={isInvitationLinkLoading}
              onCopy={copyInvitationLink}
              onShare={shareInvitationLink}
              onOpenChange={onShareInvitationLinkDrawerOpenChange}
            >
              <Button className="w-full aria-expanded:hidden">
                <ShareIcon className="size-5" />

                <span>{t('Share invitation link')}</span>
              </Button>
            </ShareInvitationLinkDrawer>
          </section>
        )}

        {hasPermission('Invitations.AcceptInvitations') && (
          <AccessRequestsDrawer tripId={tripSummary?.id ?? ''} defaultOpen={showAccessRequests} />
        )}

        <section className="flex flex-col gap-2 overflow-y-auto">
          {participants.map(participant => (
            <ParticipantListItem
              key={participant.userId}
              canManageParticipants={canManageParticipants}
              isCurrentUser={isCurrentUser(participant.userId)}
              participant={participant}
              onOpenSettings={() => openParticipantPermissions(participant.userId)}
              onRemove={() => removeParticipant({ tripId: participant.tripId, participantId: participant.userId })}
            />
          ))}
        </section>
      </main>
    </div>
  )
}

const ParticipantListItem = ({
  canManageParticipants,
  isCurrentUser,
  participant,
  onOpenSettings,
  onRemove,
}: {
  canManageParticipants: boolean
  isCurrentUser: boolean
  participant: ParticipantSummary
  onOpenSettings: () => void
  onRemove: () => void
}) => {
  const { t } = useTranslation()

  return (
    <div key={participant.userId} className="w-full p-2 grid grid-cols-[auto_1fr_auto] gap-2 bg-card rounded-[12px]">
      <Avatar className="size-12 text-xs">
        <AvatarImage src={resolveMediaUrl(participant?.avatar.url)} alt={participant?.name} />

        <AvatarFallback style={{ backgroundColor: participant?.avatar.color }}>
          {participant?.avatar.initials}
        </AvatarFallback>
      </Avatar>

      <div className="flex flex-col">
        <span className="text-base text-card-foreground">{isCurrentUser ? t('You') : participant.name}</span>

        <span className="text-xs text-muted-foreground">{participant.isAdmin ? t('Admin') : t('Member')}</span>
      </div>

      {!isCurrentUser && canManageParticipants && (
        <Popover>
          <PopoverTrigger>
            <EllipsisVerticalIcon className="size-5" />
          </PopoverTrigger>

          <PopoverContent align="end" className="bg-secondary rounded-md">
            <PopoverClose asChild>
              <Item onClick={onOpenSettings}>
                <ItemMedia>
                  <Settings2Icon className="size-5" />
                </ItemMedia>

                <ItemContent>
                  <ItemTitle>{t('Permissions')}</ItemTitle>
                </ItemContent>
              </Item>
            </PopoverClose>

            <PopoverClose asChild>
              <Item onClick={onRemove}>
                <ItemMedia>
                  <UserXIcon className="size-5" />
                </ItemMedia>

                <ItemContent>
                  <ItemTitle>{t('Remove')}</ItemTitle>
                </ItemContent>
              </Item>
            </PopoverClose>
          </PopoverContent>
        </Popover>
      )}
    </div>
  )
}

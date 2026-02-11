import { PopoverClose, PopoverContent } from '@radix-ui/react-popover'
import { useSearch } from '@tanstack/react-router'
import { ArrowLeftIcon, EllipsisVerticalIcon, ShareIcon, UserXIcon } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { AccessRequestsDrawer } from '@/components/access-requests-drawer'
import { ShareInvitationLinkDrawer } from '@/components/share-invitation-link-drawer'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Item, ItemContent, ItemMedia, ItemTitle } from '@/components/ui/item'
import { Popover, PopoverTrigger } from '@/components/ui/popover'
import { resolveMediaUrl } from '@/utils/resolve-media-url'
import type { useParticipantsPageModel } from './page-model'

export const ParticipantsPageView = ({
  tripId,
  userSummary,
  navigate,
  invitationLink,
  isInvitationLinkLoading,
  onShareInvitationLinkDrawerOpenChange,
  copyInvitationLink,
  shareInvitationLink,
  participants,
  removeParticipant,
}: ReturnType<typeof useParticipantsPageModel>) => {
  const { t } = useTranslation()
  const { showAccessRequests } = useSearch({ from: '/private/trips/$tripId/participants' })

  const isCurrentUser = (userId: string) => userId === userSummary?.id

  return (
    <div className="w-full h-full flex flex-col items-center overflow-y-hidden">
      <header className="h-16 px-4 py-2 w-full flex items-center border-b border-border">
        <div className="flex items-center gap-1">
          <button type="button" onClick={() => navigate({ to: '..' })}>
            <ArrowLeftIcon className="size-6" />
          </button>

          <h1 className="text-xl font-semibold">{t('Trip')}</h1>
        </div>
      </header>
      <main className="w-full p-4 flex flex-col gap-4">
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

        <AccessRequestsDrawer tripId={tripId} defaultOpen={showAccessRequests} />

        <section className="flex flex-col gap-2 overflow-y-auto">
          {participants.map(participant => (
            <div
              key={participant.userId}
              className="w-full p-2 grid grid-cols-[auto_1fr_auto] gap-2 bg-card rounded-[12px]"
            >
              <Avatar className="size-12 text-xs">
                <AvatarImage src={resolveMediaUrl(participant?.avatar.url)} alt={participant?.name} />

                <AvatarFallback style={{ backgroundColor: participant?.avatar.color }}>
                  {participant?.avatar.initials}
                </AvatarFallback>
              </Avatar>

              <div className="flex flex-col">
                <span className="text-base text-card-foreground">
                  {isCurrentUser(participant.userId) ? t('You') : participant.name}
                </span>

                <span className="text-xs text-muted-foreground">{participant.isAdmin ? t('Admin') : t('Member')}</span>
              </div>

              {!isCurrentUser(participant.userId) && (
                <Popover>
                  <PopoverTrigger>
                    <EllipsisVerticalIcon className="size-5" />
                  </PopoverTrigger>

                  <PopoverContent align="end" className="bg-secondary rounded-md">
                    <PopoverClose asChild>
                      <Item
                        onClick={() =>
                          removeParticipant({ tripId: participant.tripId, participantId: participant.userId })
                        }
                      >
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
          ))}
        </section>
      </main>
    </div>
  )
}

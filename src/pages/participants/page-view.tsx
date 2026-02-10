import { useSearch } from '@tanstack/react-router'
import { ArrowLeftIcon, ShareIcon } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { AccessRequestsDrawer } from '@/components/access-requests-drawer'
import { ShareInvitationLinkDrawer } from '@/components/share-invitation-link-drawer'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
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
}: ReturnType<typeof useParticipantsPageModel>) => {
  const { t } = useTranslation()
  const { showAccessRequests } = useSearch({ from: '/private/trips/$tripId/participants' })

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
            <div key={participant.userId} className="w-full p-2 flex gap-2 bg-card rounded-[12px]">
              <Avatar className="size-12 text-xs">
                <AvatarImage src={resolveMediaUrl(participant?.avatar.url)} alt={participant?.name} />

                <AvatarFallback style={{ backgroundColor: participant?.avatar.color }}>
                  {participant?.avatar.initials}
                </AvatarFallback>
              </Avatar>

              <div className="flex flex-col">
                <span className="text-base text-card-foreground">
                  {participant.userId === userSummary?.id ? t('You') : participant.name}
                </span>

                <span className="text-xs text-muted-foreground">{participant.isAdmin ? t('Admin') : t('Member')}</span>
              </div>
            </div>
          ))}
        </section>
      </main>
    </div>
  )
}

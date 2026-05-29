import { CopyIcon, ShareIcon } from 'lucide-react'
import { QRCodeSVG } from 'qrcode.react'
import { useTranslation } from 'react-i18next'
import {
  AdaptiveDialogContent,
  AdaptiveDialogDescription,
  AdaptiveDialogHeader,
  AdaptiveDialogRoot,
  AdaptiveDialogTitle,
  AdaptiveDialogTrigger,
} from '@/components/ui/adaptive-dialog'
import { Button } from '@/components/ui/button'
import { Spinner } from '@/components/ui/spinner'

type ShareInvitationLinkDrawerProps = {
  children: React.ReactNode
  invitationLink: string | undefined
  isInvitationLinkLoading: boolean
  onCopy: () => void
  onShare: () => void
  onOpenChange?: (isOpen: boolean) => void
}

export const ShareInvitationLinkDrawer = ({
  children,
  invitationLink,
  isInvitationLinkLoading,
  onCopy,
  onShare,
  onOpenChange,
}: ShareInvitationLinkDrawerProps) => {
  const { t } = useTranslation()

  return (
    <AdaptiveDialogRoot onOpenChange={onOpenChange}>
      <AdaptiveDialogTrigger asChild>{children}</AdaptiveDialogTrigger>

      <AdaptiveDialogContent>
        <AdaptiveDialogHeader>
          <AdaptiveDialogTitle>{t('Share invitation link')}</AdaptiveDialogTitle>

          <AdaptiveDialogDescription>
            {t('Through this link, participants can request access to the trip.')}
          </AdaptiveDialogDescription>
        </AdaptiveDialogHeader>

        <div className="w-full px-4 pb-4 sm:p-0 flex flex-col items-center gap-4">
          {invitationLink && (
            <div className="bg-white p-2 rounded">
              <QRCodeSVG value={invitationLink} size={180} />
            </div>
          )}

          <button
            type="button"
            className="w-full p-3 flex items-center gap-2 border border-border rounded-xl transition-all"
            onClick={onCopy}
          >
            <span className="text-sm truncate mr-auto">
              {isInvitationLinkLoading ? t('Generating invitation...') : invitationLink}
            </span>

            {isInvitationLinkLoading && <Spinner />}

            {invitationLink && <CopyIcon className="size-6 text-foreground" />}
          </button>

          {!!navigator.share && (
            <Button className="w-full" disabled={isInvitationLinkLoading} onClick={onShare}>
              <ShareIcon className="size-5" />
              {t('Share')}
            </Button>
          )}
        </div>
      </AdaptiveDialogContent>
    </AdaptiveDialogRoot>
  )
}

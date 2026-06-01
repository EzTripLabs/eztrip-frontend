import { CopyIcon, ShareIcon } from 'lucide-react'
import { QRCodeSVG } from 'qrcode.react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import { Drawer, DrawerContent, DrawerTrigger } from '@/components/ui/drawer'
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
    <Drawer onOpenChange={onOpenChange}>
      <DrawerTrigger asChild>{children}</DrawerTrigger>

      <DrawerContent className="flex flex-col items-center">
        <div className="w-full px-4 py-5 flex flex-col items-center gap-4">
          <h1 className="text-2xl font-normal">{t('Share invitation link')}</h1>

          <p className="max-w-48 text-center text-xs text-muted-foreground">
            {t('Through this link, participants can request access to the trip.')}
          </p>

          {invitationLink && (
            <div className="bg-white p-2 rounded">
              <QRCodeSVG value={invitationLink} size={180} />
            </div>
          )}

          <div className="w-full p-3 flex items-center gap-2 border border-border rounded-xl transition-all">
            {isInvitationLinkLoading && <Spinner />}

            <span className="text-xs truncate">
              {isInvitationLinkLoading ? t('Generating invitation...') : invitationLink}
            </span>

            {invitationLink && (
              <button type="button" onClick={onCopy}>
                <CopyIcon className="size-6 text-foreground" />
              </button>
            )}
          </div>

          {!!navigator.share && (
            <Button className="w-full" disabled={isInvitationLinkLoading} onClick={onShare}>
              <ShareIcon className="size-5" />
              {t('Share')}
            </Button>
          )}
        </div>
      </DrawerContent>
    </Drawer>
  )
}

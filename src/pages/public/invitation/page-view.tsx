import { CalendarDaysIcon, LogInIcon, MapPinIcon, SendIcon, UserPlus } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { EzTripIcon } from '@/components/eztrip-icon'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { resolveMediaUrl } from '@/utils/resolve-media-url'
import { useFormatDate } from '@/utils/use-format-date'
import type { useInvitationPageModel } from './page-model'

const MAX_AVATARS_TO_SHOW = 7

export const InvitationPageView = ({
  preview,
  isPreviewLoading,
  isUserLoggedIn,
  requestAccess,
  navigateToLoginPage,
  navigateToRegisterPage,
}: ReturnType<typeof useInvitationPageModel>) => {
  const { t } = useTranslation()

  const { formatDate } = useFormatDate()

  if (!preview) {
    return 'Trip not found (TODO: Tela para link expirado)'
  }

  if (isPreviewLoading) {
    return 'Trip is loading...'
  }

  const periodDisplayText = `${formatDate(preview.trip.startAt)} - ${formatDate(preview.trip.endAt)}`

  return (
    <div className="py-8 px-4 flex flex-col items-center">
      <section className="w-full flex flex-col items-center gap-4">
        <EzTripIcon className="w-full h-16" />

        <h2 className="w-4/5 text-center text-lg">{preview.trip.name}</h2>

        <div className="flex items-center gap-1">
          <CalendarDaysIcon className="size-4 text-muted-foreground" />

          <span className="text-xs text-muted-foreground">{periodDisplayText}</span>
        </div>

        <div className="flex items-start gap-1">
          <MapPinIcon className="size-4 text-muted-foreground shrink-0" />

          <span className="text-center text-xs text-muted-foreground">{preview.trip.destination}</span>
        </div>

        <div className="flex items-center -space-x-2">
          {preview.participants.slice(0, MAX_AVATARS_TO_SHOW).map((avatar, index) => (
            <Avatar key={index.toString()} className="size-10 text-xs">
              <AvatarImage src={resolveMediaUrl(avatar.url)} alt={avatar.initials} />

              <AvatarFallback style={{ backgroundColor: avatar.color }}>{avatar.initials}</AvatarFallback>
            </Avatar>
          ))}

          {preview.participants.length > MAX_AVATARS_TO_SHOW && (
            <Avatar className="size-12 text-xs">
              <AvatarFallback className="bg-secondary text-base">
                + {preview.participants.length - MAX_AVATARS_TO_SHOW}
              </AvatarFallback>
            </Avatar>
          )}
        </div>

        {isUserLoggedIn && (
          <Button className="mt-2 w-full max-w-60" onClick={requestAccess}>
            <SendIcon />
            {t('Request access')}
          </Button>
        )}

        {!isUserLoggedIn && (
          <Dialog>
            <DialogTrigger asChild>
              <Button className="mt-2 w-full max-w-60">
                <SendIcon />
                {t('Request access')}
              </Button>
            </DialogTrigger>

            <DialogContent>
              <DialogHeader>
                <DialogTitle>{t("Don't have an account yet?")}</DialogTitle>

                <DialogDescription>{t('Log in or create an account to participate in this trip')}</DialogDescription>

                <Button className="mt-2 w-full max-w-80" onClick={navigateToLoginPage}>
                  <LogInIcon />
                  {t('Login')}
                </Button>

                <Button className="mt-2 w-full max-w-80" onClick={navigateToRegisterPage}>
                  <UserPlus />
                  {t('Create an account')}
                </Button>
              </DialogHeader>
            </DialogContent>
          </Dialog>
        )}
      </section>
    </div>
  )
}

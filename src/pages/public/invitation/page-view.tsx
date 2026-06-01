import { useNavigate } from '@tanstack/react-router'
import {
  CalendarDaysIcon,
  ClockAlertIcon,
  LogInIcon,
  MapPinIcon,
  MapPinnedIcon,
  SendIcon,
  UserPlus,
} from 'lucide-react'
import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { AppAvatar } from '@/components/avatar'
import { EzTripIcon } from '@/components/eztrip-icon'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Skeleton } from '@/components/ui/skeleton'
import { Spinner } from '@/components/ui/spinner'
import { useCountdown } from '@/hooks/helpers/use-countdown'
import { useFormatDate } from '@/hooks/helpers/use-format-date'
import type { useInvitationPageModel } from './page-model'

const MAX_AVATARS_TO_SHOW = 7

export const InvitationPageView = ({
  preview,
  isPreviewLoading,
  isInvitationLinkExpired,
  isUserLoggedIn,
  requestAccess,
  navigateToLoginPage,
  navigateToRegisterPage,
}: ReturnType<typeof useInvitationPageModel>) => {
  const { t } = useTranslation()
  const navigate = useNavigate()

  const { formatDate } = useFormatDate()

  useEffect(() => {
    if (!isPreviewLoading && preview?.isRequesterParticipant) {
      toast.info(t("You're already part of this trip"))

      navigate({ to: '/trips' })
    }
  }, [preview, isPreviewLoading, navigate, t])

  if (isPreviewLoading) {
    return <InvitationPageLoading />
  }

  if (isInvitationLinkExpired) {
    return <InvitationPageLinkExpired />
  }

  if (!preview) {
    return <InvitationPageNotFound />
  }

  const periodDisplayText = `${formatDate(preview.trip.startAt)} - ${formatDate(preview.trip.endAt)}`

  return (
    <div className="py-8 px-4 flex flex-col items-center" data-testid="invitation-preview">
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
            <AppAvatar key={index.toString()} avatar={avatar} size="xl" />
          ))}

          {preview.participants.length > MAX_AVATARS_TO_SHOW && (
            <div className="size-12 flex items-center justify-center rounded-full bg-secondary text-xs font-medium">
              <span className="text-base">+ {preview.participants.length - MAX_AVATARS_TO_SHOW}</span>
            </div>
          )}
        </div>

        {isUserLoggedIn && (
          <Button className="mt-2 w-full max-w-60" onClick={requestAccess} data-testid="request-access-button">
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

            <DialogContent className="flex flex-col items-center">
              <DialogHeader>
                <DialogTitle>{t("Don't have an account yet?")}</DialogTitle>

                <DialogDescription>{t('Log in or create an account to participate in this trip')}</DialogDescription>
              </DialogHeader>

              <Button className="mt-2 w-full max-w-80" onClick={navigateToLoginPage}>
                <LogInIcon />
                {t('Login')}
              </Button>

              <Button className="mt-2 w-full max-w-80" onClick={navigateToRegisterPage}>
                <UserPlus />
                {t('Create an account')}
              </Button>
            </DialogContent>
          </Dialog>
        )}
      </section>
    </div>
  )
}

const InvitationPageLoading = () => {
  return (
    <div className="py-8 px-4 flex flex-col items-center" data-testid="invitation-loading">
      <section className="w-full flex flex-col items-center gap-4">
        <EzTripIcon className="w-full h-16" />

        <Skeleton className="w-full max-w-4/5 h-4" />

        <div className="max-w-8/10 flex items-center gap-1">
          <Skeleton className="size-4 rounded shrink-0" />

          <Skeleton className="w-52 h-2" />
        </div>

        <div className="max-w-5/10 flex items-center gap-1">
          <Skeleton className="size-4 rounded shrink-0" />

          <Skeleton className="w-32 h-2" />
        </div>

        <div className="flex items-center -space-x-2">
          {Array.from({ length: 5 }, (_, i) => (
            <Skeleton key={i.toString()} className="size-10 rounded-full" />
          ))}
        </div>

        <Skeleton className="w-full max-w-60 h-9 rounded-full" />
      </section>
    </div>
  )
}

const InvitationPageLinkExpired = () => {
  const { t } = useTranslation()
  const navigate = useNavigate()

  const { secondsRemaining } = useCountdown({
    initialCountInSeconds: 7,
    onReachingZero: () => navigate({ to: '/trips' }),
  })

  return (
    <div className="h-8/10 py-8 px-4 flex flex-col items-center justify-center gap-4" data-testid="invitation-expired">
      <ClockAlertIcon className="size-24 text-muted-foreground shrink-0" />

      <p className="text-center text-base text-muted-foreground">{t('The invitation link has expired')}</p>

      {secondsRemaining <= 5 && (
        <div className="flex items-center gap-1">
          <p className="text-center text-xs text-muted-foreground">
            {t('Redirecting in {{seconds}} seconds', { seconds: Math.ceil(secondsRemaining) })}
          </p>

          <Spinner className="size-4" />
        </div>
      )}
    </div>
  )
}

const InvitationPageNotFound = () => {
  const { t } = useTranslation()
  const navigate = useNavigate()

  const { secondsRemaining } = useCountdown({
    initialCountInSeconds: 7,
    onReachingZero: () => navigate({ to: '/trips' }),
  })

  return (
    <div
      className="h-8/10 py-8 px-4 flex flex-col items-center justify-center gap-4"
      data-testid="invitation-not-found"
    >
      <MapPinnedIcon className="size-24 stroke-1 text-muted-foreground shrink-0" />

      <p className="text-center text-base text-muted-foreground">{t('Invitation not found')}</p>

      {secondsRemaining <= 5 && (
        <div className="flex items-center gap-1">
          <p className="text-center text-xs text-muted-foreground">
            {t('Redirecting in {{seconds}} seconds', { seconds: Math.ceil(secondsRemaining) })}
          </p>

          <Spinner className="size-4" />
        </div>
      )}
    </div>
  )
}

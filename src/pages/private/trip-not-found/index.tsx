import { useNavigate } from '@tanstack/react-router'
import { MapPinnedIcon } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Spinner } from '@/components/ui/spinner'
import { useCountdown } from '@/hooks/helpers/use-countdown'

export const TripNotFoundPage = () => {
  const { t } = useTranslation()
  const navigate = useNavigate()

  const { secondsRemaining } = useCountdown({
    initialCountInSeconds: 7,
    onReachingZero: () => navigate({ to: '/trips' }),
  })

  return (
    <div className="h-8/10 py-8 px-4 flex flex-col items-center justify-center gap-4">
      <MapPinnedIcon className="size-24 stroke-1 text-muted-foreground shrink-0" />

      <p className="text-center text-base text-muted-foreground">{t('Trip not found')}</p>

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

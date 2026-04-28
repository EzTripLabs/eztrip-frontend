import { useTranslation } from 'react-i18next'
import { RouteFeedbackLayout } from '@/components/route-feedback-layout'
import { useCountdown } from '@/hooks/helpers/use-countdown'

export const AccessDeniedPage = ({ onReachingZero }: { onReachingZero: () => void }) => {
  const { t } = useTranslation()

  const { secondsRemaining } = useCountdown({
    initialCountInSeconds: 7,
    onReachingZero: onReachingZero,
  })

  return (
    <RouteFeedbackLayout
      title={t('Access denied')}
      description={t('Redirecting in {{seconds}} seconds', { seconds: Math.ceil(secondsRemaining) })}
      action={t('Back to home')}
    />
  )
}

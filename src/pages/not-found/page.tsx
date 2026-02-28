import { useTranslation } from 'react-i18next'
import { RouteFeedbackLayout } from '@/components/route-feedback-layout'

export const RouteNotFoundPage = () => {
  const { t } = useTranslation()

  return (
    <RouteFeedbackLayout
      title={t('Page not found')}
      description={t('The page you tried to access does not exist or has been moved.')}
      action={t('Go to home')}
    />
  )
}

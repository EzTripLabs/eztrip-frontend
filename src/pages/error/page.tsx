import { useTranslation } from 'react-i18next'
import { RouteFeedbackLayout } from '@/components/route-feedback-layout'

export const RouteErrorPage = () => {
  const { t } = useTranslation()

  return (
    <RouteFeedbackLayout
      title={t('Unexpected error')}
      description={t('There was a problem loading this page. Please try again in a few moments.')}
      action={t('Back to home')}
    />
  )
}

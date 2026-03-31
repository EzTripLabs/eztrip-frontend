import { useTranslation } from 'react-i18next'
import { Spinner } from '@/components/ui/spinner'

export const AuthCallbackPageView = () => {
  const { t } = useTranslation()

  return (
    <main className="h-dvh px-4 flex items-center gap-2 justify-center animate-pulse" data-testid="auth-callback-page">
      <Spinner />
      <p>{t('Finishing sign-in...')}</p>
    </main>
  )
}

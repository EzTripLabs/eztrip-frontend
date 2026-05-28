import { Link } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'

export const LegalFooter = () => {
  const { t } = useTranslation()

  return (
    <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground">
      <Link to="/privacy" className="underline hover:text-foreground transition-colors">
        {t('Privacy Policy')}
      </Link>

      <span aria-hidden="true">&middot;</span>

      <Link to="/terms" className="underline hover:text-foreground transition-colors">
        {t('Terms of Service')}
      </Link>
    </div>
  )
}

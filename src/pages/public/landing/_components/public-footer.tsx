import { Link } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { EzTripIcon } from '@/components/eztrip-icon'

export const PublicFooter = () => {
  const { t } = useTranslation()

  return (
    <footer className="border-t border-border bg-muted/50">
      <div className="mx-auto max-w-320 px-4 md:px-8 py-12">
        <div className="flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="flex flex-col items-center md:items-start gap-3">
            <EzTripIcon className="h-10 w-auto" />

            <p className="text-sm text-muted-foreground text-center md:text-left max-w-80">
              {t('Plan trips together')}
            </p>
          </div>

          <div className="flex flex-col items-center md:items-end gap-2 text-sm text-muted-foreground">
            <Link to="/privacy" className="hover:text-foreground transition-colors">
              {t('Privacy Policy')}
            </Link>

            <Link to="/terms" className="hover:text-foreground transition-colors">
              {t('Terms of Service')}
            </Link>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-border text-center text-xs text-muted-foreground">
          {t('© {{year}} EzTripLabs. All rights reserved.', { year: '2026' })}
        </div>
      </div>
    </footer>
  )
}

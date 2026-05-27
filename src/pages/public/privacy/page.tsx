import { Link } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { EzTripIcon } from '@/components/eztrip-icon'
import { PrivacySectionsEn } from './sections-en'
import { PrivacySectionsPtBr } from './sections-pt-br'

export const PrivacyPolicyPage = () => {
  const { i18n, t } = useTranslation()
  const Sections = i18n.language.startsWith('pt') ? PrivacySectionsPtBr : PrivacySectionsEn

  return (
    <main className="min-h-dvh md:px-4 md:py-12 flex items-start justify-center overflow-y-auto">
      <article className="w-full max-w-196 p-6 flex flex-col items-start gap-6 bg-card border border-border md:rounded-xl shadow-[0px_10px_18px_0px] shadow-black/50">
        <EzTripIcon className="h-16 w-auto self-center" />

        <h1 className="text-2xl font-bold">{t('Privacy Policy')}</h1>

        <p className="text-sm text-muted-foreground">{t('Last updated: May 27, 2026')}</p>

        <Sections />

        <Link to="/login" className="self-center text-sm text-muted-foreground underline">
          {t('Back to Login')}
        </Link>
      </article>
    </main>
  )
}

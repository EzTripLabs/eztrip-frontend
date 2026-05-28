import { Link } from '@tanstack/react-router'
import { useCallback, useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { EzTripIcon } from '@/components/eztrip-icon'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { useAuthStore } from '@/stores/auth-store'
import { browserStorage } from '@/stores/browser-storage'

export const PublicNavbar = () => {
  const { t, i18n } = useTranslation()
  const isAuthenticated = useAuthStore(state => state.isAuthenticated)

  useEffect(() => {
    if (isAuthenticated) {
      return
    }

    const saved = browserStorage.get<string>('locale')
    if (saved && saved !== i18n.language) {
      i18n.changeLanguage(saved)
    }
  }, [i18n, isAuthenticated])

  useEffect(() => {
    const isPt = i18n.language.startsWith('pt')
    document.title = isPt ? 'EzTrip — Planeje viagens juntos' : 'EzTrip — Plan trips together'

    const metaDescription = document.querySelector('meta[name="description"]')
    if (metaDescription) {
      metaDescription.setAttribute(
        'content',
        isPt
          ? 'EzTrip ajuda grupos a organizar viagens juntos: itinerário, despesas, listas de bagagem e mais. Planeje sua próxima viagem em grupo.'
          : 'EzTrip helps groups organize trips together: itinerary, expenses, packing lists, and more. Plan your next group trip.',
      )
    }
  }, [i18n.language])

  const toggleLanguage = useCallback(
    (locale: string) => {
      i18n.changeLanguage(locale)
      browserStorage.set('locale', locale)
    },
    [i18n],
  )

  const isPt = i18n.language.startsWith('pt')

  return (
    <header className="fixed top-0 left-0 right-0 z-50 backdrop-blur-xl bg-background/70 border-b border-border">
      <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 md:px-8">
        <Link to="/" className="shrink-0">
          <EzTripIcon className="h-10 w-auto" />
        </Link>

        <div className="hidden md:flex items-center gap-8 text-sm text-muted-foreground">
          <a href="#features" className="hover:text-foreground transition-colors">
            {t('Features')}
          </a>

          <a href="#how-it-works" className="hover:text-foreground transition-colors">
            {t('How it works')}
          </a>
        </div>

        <div className="flex items-center gap-3">
          <Button variant="ghost" size="sm" asChild>
            <Link to="/login">{t('Login')}</Link>
          </Button>

          <Button size="sm" asChild>
            <Link to="/register">{t('Sign up')}</Link>
          </Button>

          <div className="flex items-center rounded-md border border-border p-0.5">
            <button
              type="button"
              onClick={() => toggleLanguage('ptBR')}
              className={cn(
                'rounded-full px-2 py-1 text-xs font-medium transition-colors',
                isPt ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground',
              )}
            >
              PT
            </button>

            <button
              type="button"
              onClick={() => toggleLanguage('enUS')}
              className={cn(
                'rounded-full px-2 py-1 text-xs font-medium transition-colors',
                isPt ? 'text-muted-foreground hover:text-foreground' : 'bg-primary text-primary-foreground',
              )}
            >
              EN
            </button>
          </div>
        </div>
      </nav>
    </header>
  )
}

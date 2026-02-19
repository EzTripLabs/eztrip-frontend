import { ReactQueryDevtools } from '@tanstack/react-query-devtools'
import { Outlet } from '@tanstack/react-router'
import { TanStackRouterDevtools } from '@tanstack/react-router-devtools'
import { useLayoutEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { Toaster } from './components/ui/sonner'
import { useRealTimeUpdates } from './hooks/behaviors/use-real-time-updates'
import { useAuthStore } from './stores/auth-store'

export function RootComponent() {
  useRealTimeUpdates()

  const { i18n } = useTranslation()

  const { userSummary } = useAuthStore()

  useLayoutEffect(() => {
    if (userSummary?.language) {
      i18n.changeLanguage(userSummary?.language)
    }
  }, [userSummary?.language, i18n.changeLanguage])

  return (
    <>
      <Outlet />
      <Toaster />
      <ReactQueryDevtools buttonPosition="bottom-left" />
      <TanStackRouterDevtools position="bottom-right" />
    </>
  )
}

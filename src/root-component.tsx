import { ReactQueryDevtools } from '@tanstack/react-query-devtools'
import { HeadContent, Outlet } from '@tanstack/react-router'
import { TanStackRouterDevtools } from '@tanstack/react-router-devtools'
import { useLayoutEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { Toaster } from './components/ui/sonner'
import { useRealTime } from './real-time-handlers/use-real-time'
import { useAuthStore } from './stores/auth-store'

export function RootComponent() {
  useRealTime()

  const { i18n } = useTranslation()

  const { userSummary } = useAuthStore()

  useLayoutEffect(() => {
    if (userSummary?.language) {
      i18n.changeLanguage(userSummary?.language)
    }
  }, [userSummary?.language, i18n.changeLanguage])

  return (
    <>
      <HeadContent />
      <Outlet />
      <Toaster />
      <ReactQueryDevtools buttonPosition="bottom-left" />
      <TanStackRouterDevtools position="bottom-right" />
    </>
  )
}

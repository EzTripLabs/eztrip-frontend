import type { HubConnection } from '@microsoft/signalr'
import { useQueryClient } from '@tanstack/react-query'
import { useLocation, useNavigate } from '@tanstack/react-router'
import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { registerRealTimeHandlers } from '@/real-time-handlers'
import { useAuthStore } from '@/stores/auth-store'

export const useHubHandlers = (connection: HubConnection | null) => {
  const currentUser = useAuthStore(s => s.userSummary)
  const location = useLocation()
  const navigate = useNavigate()
  const { t } = useTranslation()
  const queryClient = useQueryClient()

  useEffect(() => {
    if (!connection || !currentUser) {
      return
    }

    registerRealTimeHandlers(connection, {
      currentUser,
      location,
      navigate,
      queryClient,
      toast,
      t,
      sendToServer: (methodName: string, ...args: unknown[]) => connection.invoke(methodName, ...args),
    })
  }, [connection, currentUser, location, navigate, queryClient, t])
}

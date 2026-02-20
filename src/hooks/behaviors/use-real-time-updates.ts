import { useQueryClient } from '@tanstack/react-query'
import { useEffect } from 'react'
import { startHubConnection, stopHubConnection } from '@/lib/signalr/hub-connection'
import { registerRealTimeUpdateHandlers } from '@/real-time-update-handlers/register-real-time-updates-handlers'
import { useAuthStore } from '@/stores/auth-store'
import { useErrorHandler } from '@/utils/use-error-handler'

export const useRealTimeUpdates = () => {
  const accessToken = useAuthStore(s => s.accessToken)

  const queryClient = useQueryClient()

  const { errorHandler } = useErrorHandler()

  useEffect(() => {
    if (!accessToken) {
      return
    }

    startHubConnection(accessToken)
      .then(hubConnection => {
        registerRealTimeUpdateHandlers(hubConnection, queryClient)
      })
      .catch(reason => {
        queryClient.clear()

        errorHandler(reason)
      })

    return () => {
      stopHubConnection()
    }
  }, [accessToken, queryClient, errorHandler])
}

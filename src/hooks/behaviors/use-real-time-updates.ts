import { useQueryClient } from '@tanstack/react-query'
import { useEffect } from 'react'
import { getSignalRConnection } from '@/lib/signalr/connection'
import { registerRealTimeUpdateHandlers } from '@/real-time-update-handlers/register-handlers'
import { useAuthStore } from '@/stores/auth-store'

export const useRealTimeUpdates = () => {
  const accessToken = useAuthStore(s => s.accessToken)

  const queryClient = useQueryClient()

  useEffect(() => {
    if (!accessToken) {
      return
    }

    const connection = getSignalRConnection(accessToken)

    registerRealTimeUpdateHandlers(connection, queryClient)

    connection
      .start()
      .then(() => console.log('SignalR connected'))
      .catch(console.error)

    return () => {
      connection.stop()
    }
  }, [accessToken, queryClient])
}

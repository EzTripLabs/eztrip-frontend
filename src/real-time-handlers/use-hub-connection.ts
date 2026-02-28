import type { HubConnection } from '@microsoft/signalr'
import { useEffect, useState } from 'react'
import { startHubConnection, stopHubConnection } from '@/lib/signalr/hub-connection'
import { useAuthStore } from '@/stores/auth-store'

export const useHubConnection = ({ onError }: { onError: (error: Error) => void }) => {
  const accessToken = useAuthStore(s => s.accessToken)

  const [connection, setConnection] = useState<HubConnection | null>(null)

  // biome-ignore lint/correctness/useExhaustiveDependencies: Já possui todas as dependências que realmente importam
  useEffect(() => {
    if (!accessToken) {
      return
    }

    let isMounted = true

    startHubConnection(accessToken)
      .then(connection => {
        if (isMounted) {
          setConnection(connection)
        }
      })
      .catch(onError)

    return () => {
      isMounted = false
      stopHubConnection()
      setConnection(null)
    }
  }, [accessToken])

  return { connection }
}

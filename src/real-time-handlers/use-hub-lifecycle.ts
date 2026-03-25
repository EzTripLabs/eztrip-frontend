import type { HubConnection } from '@microsoft/signalr'
import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'

export const useHubLifecycle = (connection: HubConnection | null) => {
  const { t } = useTranslation()

  useEffect(() => {
    if (!connection) {
      return
    }

    const toastId = 'hub-connection-status'
    let reconnecting = false

    const handleReconnecting = (error?: Error) => {
      console.error(error)
      reconnecting = true

      toast.loading(t('Reconnecting...'), {
        id: toastId,
        duration: Number.POSITIVE_INFINITY,
      })
    }

    const handleReconnected = () => {
      reconnecting = false

      toast.success(t('Connection restored'), {
        id: toastId,
        duration: 3000,
      })
    }

    const handleClose = (error?: Error) => {
      console.error(error)

      if (reconnecting) {
        toast.dismiss(toastId)
        reconnecting = false
      }

      if (!error) {
        return
      }

      toast.error(t('The live connection has been terminated.'), {
        id: toastId,
        duration: Number.POSITIVE_INFINITY,
      })
    }

    connection.onreconnecting(handleReconnecting)
    connection.onreconnected(handleReconnected)
    connection.onclose(handleClose)

    return () => {
      connection.off('reconnecting', handleReconnecting)
      connection.off('reconnected', handleReconnected)
      connection.off('close', handleClose)
    }
  }, [connection, t])
}

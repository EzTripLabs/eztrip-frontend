import { useQueryClient } from '@tanstack/react-query'
import { useLocation, useNavigate } from '@tanstack/react-router'
import { useCallback, useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { startHubConnection, stopHubConnection } from '@/lib/signalr/hub-connection'
import { registerRealTimeHandlers } from '@/real-time-handlers'
import { useAuthStore } from '@/stores/auth-store'
import { useErrorHandler } from '@/utils/use-error-handler'

export const useRealTime = () => {
  const { t } = useTranslation()

  const navigate = useNavigate()
  const location = useLocation()

  const currentUser = useAuthStore(s => s.userSummary)
  const accessToken = useAuthStore(s => s.accessToken)

  const queryClient = useQueryClient()

  const { errorHandler } = useErrorHandler()

  // biome-ignore lint/correctness/useExhaustiveDependencies: Já possui todas as dependências que realmente importam
  const handleHubConnection = useCallback(() => {
    if (currentUser === undefined || !accessToken) {
      return
    }

    startHubConnection(accessToken)
      .then(hubConnection => {
        registerRealTimeHandlers(hubConnection, {
          currentUser,
          queryClient,
          toast,
          t,
          navigate,
          location,
        })

        const toastId = 'hub-connection-status'
        let reconnectingToastId: string | number | null = null

        hubConnection.onreconnecting(error => {
          console.error(error)

          if (!reconnectingToastId) {
            reconnectingToastId = toast.loading(t('Reconectando...'), {
              duration: Number.POSITIVE_INFINITY,
              id: toastId,
            })
          }
        })

        hubConnection.onreconnected(() => {
          toast.success(t('Conexão restabelecida'), {
            id: toastId,
            duration: 3000,
          })

          reconnectingToastId = null
        })

        hubConnection.onclose(error => {
          console.error(error)

          if (reconnectingToastId) {
            toast.dismiss(reconnectingToastId)
            reconnectingToastId = null
          }

          if (!error) {
            return
          }

          toast.error(t('A conexão em tempo real foi encerrada.'), {
            id: toastId,
            duration: Number.POSITIVE_INFINITY,
          })
        })
      })
      .catch(reason => {
        queryClient.clear()

        errorHandler(reason)
      })
  }, [accessToken])

  useEffect(() => {
    handleHubConnection()

    return () => {
      stopHubConnection()
    }
  }, [handleHubConnection])
}

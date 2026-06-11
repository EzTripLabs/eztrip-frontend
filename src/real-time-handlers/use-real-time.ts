import { useQueryClient } from '@tanstack/react-query'
import { useErrorHandler } from '@/hooks/helpers/use-error-handler'
import { useHubConnection } from './use-hub-connection'
import { useHubHandlers } from './use-hub-handlers'
import { useHubLifecycle } from './use-hub-lifecycle'

export const useRealTime = () => {
  const queryClient = useQueryClient()

  const { errorHandler } = useErrorHandler()

  const { connection } = useHubConnection({
    onError: error => {
      queryClient.clear()
      errorHandler(error)
    },
  })

  useHubLifecycle(connection)

  useHubHandlers(connection)
}

import { useNavigate, useSearch } from '@tanstack/react-router'
import { useLayoutEffect } from 'react'
import { useErrorHandler } from '@/hooks/helpers/use-error-handler'
import { type RefreshService, resetAuthenticatedSession } from '@/services/auth'
import { useAuthStore } from '@/stores/auth-store'

export const useAuthCallbackPageModel = ({ refreshService }: { refreshService: RefreshService }) => {
  const navigate = useNavigate()
  const { redirectTo, error } = useSearch({ strict: false })
  const authenticate = useAuthStore(s => s.authenticate)
  const { errorHandler } = useErrorHandler()

  // biome-ignore lint/correctness/useExhaustiveDependencies: Deve executar apenas ao montar
  useLayoutEffect(() => {
    if (error) {
      errorHandler(error)
      navigate({ to: '/login', search: { redirectTo } })
      return
    }

    refreshService()
      .then(async response => {
        resetAuthenticatedSession()
        await authenticate(response.userSummary, response.accessToken)
        navigate({ to: redirectTo || '/trips' })
      })
      .catch(cause => {
        errorHandler(cause)
        navigate({ to: '/login', search: { redirectTo } })
      })
  }, [])
}

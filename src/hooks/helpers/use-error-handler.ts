import { isAxiosError } from 'axios'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'

const toastError = (errorMessage: string) => toast.error(errorMessage, { id: errorMessage })

export const useErrorHandler = () => {
  const { t } = useTranslation()

  const errorHandler = (error: unknown) => {
    // 1. Erro simples já como string
    if (typeof error === 'string') {
      toast.error(t(error))
      return
    }

    // 2. Erros HTTP (Axios)
    if (isAxiosError(error)) {
      // Sem resposta -> rede / timeout
      if (!error.response) {
        toastError(t('Unable to connect to the server. Please check your internet connection.'))
        return
      }

      const { status, data } = error.response

      // 2.1 Erros específicos vindos do backend
      const responseErrors = data?.errorMessages as
        | Array<{ message: string; messageValues?: Record<string, string> }>
        | undefined

      if (responseErrors?.length) {
        for (const { message, messageValues } of responseErrors) {
          toastError(t(message, messageValues))
        }
        return
      }

      // 2.2 Erros genéricos por status HTTP
      switch (status) {
        case 429: {
          const retryAfterSeconds = data?.retryAfterSeconds ?? error.response.headers?.['retry-after']
          toastError(
            t('Too many requests. Please wait {{seconds}} seconds before trying again.', {
              seconds: retryAfterSeconds,
            }),
          )
          break
        }

        case 400:
          toastError(t('Something went wrong with your request. Please try again.'))
          break

        case 401:
          toastError(t('Your session has expired. Please log in again.'))
          break

        case 403:
          toastError(t('You do not have permission to perform this action.'))
          break

        case 404:
          toastError(t('The requested resource was not found.'))
          break

        case 500:
        case 502:
        case 503:
        case 504:
          toastError(t('A server error occurred. Please try again later.'))
          break

        default:
          toastError(t('An unexpected error occurred. Please try again.'))
      }

      return
    }

    // 3. Qualquer erro não previsto
    toastError(t('An unexpected error occurred. Please try again.'))
  }

  return {
    errorHandler,
  }
}

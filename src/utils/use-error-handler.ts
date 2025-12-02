import { AxiosError } from 'axios'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'

export const useErrorHandler = () => {
  const { t } = useTranslation()

  const errorHandler = (error: unknown) => {
    if (typeof error === 'string') {
      toast.error(t(error))
      return
    }

    if (error instanceof AxiosError) {
      const responseErrors = error.response?.data?.errorMessages as
        | Array<{ message: string; messageValues: Record<string, string> }>
        | undefined

      if (responseErrors !== undefined && responseErrors.length > 0) {
        for (const responseError of responseErrors) {
          toast.error(t(responseError.message, responseError.messageValues))
        }
      }

      return
    }

    toast.error(t('An unexpected error occurred'))
  }

  return {
    errorHandler,
  }
}

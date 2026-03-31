import { isAxiosError } from 'axios'

export const hasBackendMessage = (error: unknown, expectedMessage: string) => {
  if (!isAxiosError(error)) {
    return false
  }

  const responseErrors = error.response?.data?.errorMessages as Array<{ message: string }> | undefined

  return responseErrors?.some(({ message }) => message.includes(expectedMessage)) ?? false
}

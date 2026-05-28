import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation } from '@tanstack/react-query'
import { useNavigate, useSearch } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod/v4'
import { useErrorHandler } from '@/hooks/helpers/use-error-handler'
import { type LoginService, type RedirectToGoogleSignInService } from '@/services/auth'
import { useAuthStore } from '@/stores/auth-store'
import { hasBackendMessage } from '@/utils/has-backend-message'

const loginFormSchema = z.object({
  email: z.email({ message: 'Invalid email' }),
  password: z.string().min(1, { message: 'Password is required' }),
})

type UseLoginPageModelProps = {
  loginService: LoginService
  redirectToGoogleSignInService: RedirectToGoogleSignInService
}

export const useLoginPageModel = ({ loginService, redirectToGoogleSignInService }: UseLoginPageModelProps) => {
  const navigate = useNavigate()
  const { redirectTo, error: errorFromUrl } = useSearch({ from: '/public/login' })
  const { errorHandler } = useErrorHandler()
  const { authenticate } = useAuthStore()

  const [errorMessage, setErrorMessage] = useState('')

  const {
    register,
    handleSubmit,
    formState: { errors: fieldErrors },
  } = useForm({
    resolver: zodResolver(loginFormSchema),
  })

  const { mutate, isPending } = useMutation({
    mutationFn: loginService,
    onSuccess: async data => {
      await authenticate(data.userSummary, data.accessToken)

      navigate({ to: redirectTo || '/trips' })
    },
    onError: (error, variables) => {
      errorHandler(error)

      if (hasBackendMessage(error, 'Email not verified')) {
        navigate({ to: '/verify-email', search: { email: variables.email, redirectTo } })
      }
    },
  })

  useEffect(() => {
    if (errorFromUrl) {
      setErrorMessage(errorFromUrl)

      navigate({
        to: '/login',
        search: ({ error, ...params }) => params,
        replace: true,
      })
    }
  }, [errorFromUrl, navigate])

  return {
    register,
    handleSubmit: handleSubmit(data => mutate(data)),
    isPending,
    fieldErrors,
    errorMessage,
    continueWithGoogle: () => redirectToGoogleSignInService(redirectTo),
  }
}

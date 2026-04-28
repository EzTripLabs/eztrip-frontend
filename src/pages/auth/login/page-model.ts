import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation } from '@tanstack/react-query'
import { useNavigate, useSearch } from '@tanstack/react-router'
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
  const { redirectTo } = useSearch({ strict: false })
  const { errorHandler } = useErrorHandler()
  const { authenticate } = useAuthStore()

  const {
    register,
    handleSubmit,
    formState: { errors },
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

  return {
    register,
    handleSubmit: handleSubmit(data => mutate(data)),
    isPending,
    errors,
    continueWithGoogle: () => redirectToGoogleSignInService(redirectTo),
  }
}

import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation } from '@tanstack/react-query'
import { useNavigate, useSearch } from '@tanstack/react-router'
import { useForm } from 'react-hook-form'
import { z } from 'zod/v4'
import type { LoginService } from '@/services/auth'
import { useAuthStore } from '@/stores/auth-store'
import { useErrorHandler } from '@/utils/use-error-handler'

const loginFormSchema = z.object({
  email: z.email({ message: 'Invalid email' }),
  password: z.string().min(1, { message: 'Password is required' }),
})

type LoginFormSchema = z.infer<typeof loginFormSchema>

export const useLoginPageModel = ({ loginService }: { loginService: LoginService }) => {
  const navigate = useNavigate()
  const { redirectTo } = useSearch({ from: '/public/login' })
  const { errorHandler } = useErrorHandler()
  const { authenticate } = useAuthStore()

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormSchema>({
    resolver: zodResolver(loginFormSchema),
  })

  const { mutateAsync, isPending } = useMutation({
    mutationFn: loginService,
    onSuccess: async data => {
      await authenticate(data.userSummary, data.accessToken)

      navigate({ to: redirectTo || '/trips' })
    },
    onError: errorHandler,
  })

  return {
    register,
    handleSubmit: handleSubmit(data => mutateAsync(data)),
    isPending,
    errors,
  }
}

import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation } from '@tanstack/react-query'
import { useNavigate } from '@tanstack/react-router'
import { useForm } from 'react-hook-form'
import { z } from 'zod/v4'
import type { LoginService } from '@/services/auth'
import { useAuthStore } from '@/stores/auth-store'
import { useErrorHandler } from '@/utils/use-error-handler'

const passwordPattern = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*\W).{8,}$/

const loginFormSchema = z.object({
  email: z.email({ message: 'Invalid email' }),
  password: z.string().min(8, { message: 'Password must be at least 8 characters' }).regex(passwordPattern, {
    message: 'Password must contain an uppercase letter, a lowercase letter, a number and a symbol',
  }),
})

type LoginFormSchema = z.infer<typeof loginFormSchema>

export const useLoginPageModel = ({ loginService }: { loginService: LoginService }) => {
  const navigate = useNavigate()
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
      await authenticate(data.user, data.accessToken)

      navigate({ to: '/trips' })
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

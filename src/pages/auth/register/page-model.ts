import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation } from '@tanstack/react-query'
import { useNavigate, useSearch } from '@tanstack/react-router'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { z } from 'zod/v4'
import type { RegisterService } from '@/services/auth'
import { passwordPattern } from '@/utils/password-regex'
import { useErrorHandler } from '@/utils/use-error-handler'

const registerFormSchema = z
  .object({
    name: z
      .string()
      .min(2, { message: 'Name must be at least 2 characters' })
      .max(255, { message: 'Name cannot have more than 255 characters' }),
    email: z.string().email({ message: 'Invalid email' }),
    password: z.string().min(8, { message: 'Password must be at least 8 characters' }).regex(passwordPattern, {
      message: 'Password must contain an uppercase letter, a lowercase letter, a number and a symbol',
    }),
    confirmPassword: z.string(),
  })
  .refine(data => data.password === data.confirmPassword, {
    message: 'Confirm password must match the password',
    path: ['confirmPassword'], // mostra o erro no campo certo
  })

type RegisterFormSchema = z.infer<typeof registerFormSchema>

export const useRegisterPageModel = ({ registerService }: { registerService: RegisterService }) => {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { redirectTo } = useSearch({ from: '/public/register' })
  const { errorHandler } = useErrorHandler()

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormSchema>({
    resolver: zodResolver(registerFormSchema),
  })

  const { mutateAsync } = useMutation({
    mutationFn: registerService,
    onSuccess() {
      toast.success(t('Account created successfully'))

      navigate({ to: '/login', search: { redirectTo } })
    },
    onError: errorHandler,
  })

  return {
    register,
    handleSubmit: handleSubmit(data =>
      mutateAsync({
        name: data.name,
        email: data.email,
        password: data.password,
      }),
    ),
    errors,
  }
}

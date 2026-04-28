import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation } from '@tanstack/react-query'
import { useNavigate, useSearch } from '@tanstack/react-router'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { z } from 'zod/v4'
import { useErrorHandler } from '@/hooks/helpers/use-error-handler'
import type { ResetPasswordService } from '@/services/auth'
import { passwordPattern } from '@/utils/password-regex'

const resetPasswordFormSchema = z
  .object({
    password: z.string().min(8, { message: 'Password must be at least 8 characters' }).regex(passwordPattern, {
      message: 'Password must contain an uppercase letter, a lowercase letter, a number and a symbol',
    }),
    confirmPassword: z.string(),
  })
  .refine(data => data.password === data.confirmPassword, {
    message: 'Confirm password must match the password',
    path: ['confirmPassword'],
  })

type ResetPasswordFormSchema = z.infer<typeof resetPasswordFormSchema>

export const useResetPasswordPageModel = ({ resetPasswordService }: { resetPasswordService: ResetPasswordService }) => {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { token = '' } = useSearch({ strict: false })
  const { errorHandler } = useErrorHandler()

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ResetPasswordFormSchema>({
    resolver: zodResolver(resetPasswordFormSchema),
  })

  const { mutate, isPending } = useMutation({
    mutationFn: resetPasswordService,
    onSuccess: () => {
      toast.success(t('Your password has been updated. Please log in again.'))
      navigate({ to: '/login' })
    },
    onError: errorHandler,
  })

  return {
    register,
    errors,
    isPending,
    hasToken: Boolean(token),
    handleSubmit: handleSubmit(data => mutate({ token, newPassword: data.password })),
  }
}

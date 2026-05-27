import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation } from '@tanstack/react-query'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { z } from 'zod/v4'
import { useErrorHandler } from '@/hooks/helpers/use-error-handler'
import type { ForgotPasswordService } from '@/services/auth'

const RESEND_COOLDOWN_SECONDS = 60

const forgotPasswordFormSchema = z.object({
  email: z.email({ message: 'Invalid email' }),
})

type ForgotPasswordFormSchema = z.infer<typeof forgotPasswordFormSchema>

export const useForgotPasswordPageModel = ({
  forgotPasswordService,
}: {
  forgotPasswordService: ForgotPasswordService
}) => {
  const { t } = useTranslation()
  const { errorHandler } = useErrorHandler()

  const [cooldownKey, setCooldownKey] = useState(0)

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<ForgotPasswordFormSchema>({
    resolver: zodResolver(forgotPasswordFormSchema),
  })

  const email = watch('email')

  const { mutate, isPending, isSuccess } = useMutation({
    mutationFn: forgotPasswordService,
    onSuccess: () => {
      setCooldownKey(prev => prev + 1)
    },
    onError: errorHandler,
  })

  return {
    register,
    errors,
    isPending,
    isSuccess,
    isOnCooldown: cooldownKey > 0,
    cooldownKey,
    cooldownSeconds: RESEND_COOLDOWN_SECONDS,
    stopCooldown: () => setCooldownKey(0),
    submittedEmail: email,
    successMessage: email
      ? t('If an account exists for {{email}}, you will receive a password reset link shortly', { email })
      : t('Password reset email sent'),
    handleSubmit: handleSubmit(data => mutate(data)),
  }
}

import { useMutation } from '@tanstack/react-query'
import { useNavigate, useSearch } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { useErrorHandler } from '@/hooks/helpers/use-error-handler'
import type { ConfirmEmailService, ResendVerificationEmailService } from '@/services/auth'

const RESEND_COOLDOWN_SECONDS = 60

type VerifyEmailPageModelProps = {
  confirmEmailService: ConfirmEmailService
  resendVerificationEmailService: ResendVerificationEmailService
}

export const useVerifyEmailPageModel = ({
  confirmEmailService,
  resendVerificationEmailService,
}: VerifyEmailPageModelProps) => {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { errorHandler } = useErrorHandler()
  const { token, email, redirectTo } = useSearch({ strict: false })

  const [cooldownKey, setCooldownKey] = useState(0)

  const {
    mutate: confirmEmail,
    isError: isConfirmationError,
    isPending: isConfirmationPending,
  } = useMutation({
    mutationFn: confirmEmailService,
    onSuccess: () => {
      toast.success(t('Your email has been verified successfully'))

      navigate({ to: '/login', search: { redirectTo }, replace: true })
    },
    onError: errorHandler,
  })

  const {
    mutate: resendVerificationEmail,
    isSuccess: isResendSuccess,
    isPending: isResendPending,
  } = useMutation({
    mutationFn: resendVerificationEmailService,
    onSuccess: (_data, variables) => {
      setCooldownKey(prev => prev + 1)

      toast.success(t('Verification email sent'))

      // faz essa navegação para retirar o token do search params
      navigate({ to: '/verify-email', search: { email: variables.email, redirectTo } })
    },
    onError: errorHandler,
  })

  // biome-ignore lint/correctness/useExhaustiveDependencies: a
  useEffect(() => {
    if (!token || isConfirmationPending) {
      return
    }

    confirmEmail({ token })
  }, [token])

  const isConfirmMode = Boolean(token)

  return {
    email,
    isConfirmMode,
    isConfirmationPending,
    isConfirmationError,
    isResendPending,
    isResendSuccess,
    isOnCooldown: cooldownKey > 0,
    cooldownKey,
    cooldownSeconds: RESEND_COOLDOWN_SECONDS,
    stopCooldown: () => setCooldownKey(0),
    resendVerificationEmail: () =>
      resendVerificationEmail({ email: email ?? '', afterVerifyEmailRedirectToPath: redirectTo }),
  }
}

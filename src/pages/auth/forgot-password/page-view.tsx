import { Link } from '@tanstack/react-router'
import { useId } from 'react'
import { useTranslation } from 'react-i18next'
import { EzTripIcon } from '@/components/eztrip-icon'
import { Button } from '@/components/ui/button'
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { useCountdown } from '@/hooks/helpers/use-countdown'
import type { useForgotPasswordPageModel } from './page-model'

export const ForgotPasswordPageView = ({
  register,
  errors,
  isPending,
  isSuccess,
  isOnCooldown,
  cooldownKey,
  cooldownSeconds,
  stopCooldown,
  successMessage,
  handleSubmit,
}: ReturnType<typeof useForgotPasswordPageModel>) => {
  const { t } = useTranslation()
  const emailId = useId()

  return (
    <main className="h-dvh px-4 flex items-center justify-center">
      <form
        className="w-full max-w-140 p-4 flex flex-col items-center gap-4 bg-card border border-border rounded-xl shadow-[0px_10px_18px_0px] shadow-black/50"
        onSubmit={handleSubmit}
        data-testid="forgot-password-form"
      >
        <EzTripIcon className="h-20 w-auto" />

        <h1>{t('Forgot password')}</h1>

        <FieldGroup>
          <FieldDescription className="px-2 text-center">
            {isSuccess ? successMessage : t('Enter your email and we will send you a password reset link')}
          </FieldDescription>

          <Field>
            <FieldLabel htmlFor={emailId}>{t('Email')}</FieldLabel>

            <Input
              id={emailId}
              type="email"
              autoComplete="email"
              data-testid="email-input"
              placeholder="m@example.com"
              {...register('email')}
            />

            <FieldError data-testid="email-error">{t(errors.email?.message ?? '')}</FieldError>
          </Field>

          {isOnCooldown ? (
            <CooldownButton
              key={cooldownKey}
              seconds={cooldownSeconds}
              onComplete={stopCooldown}
              label={t('Send reset link')}
            />
          ) : (
            <Button data-testid="submit-button" className="w-full" disabled={isPending}>
              {t('Send reset link')}
            </Button>
          )}

          <FieldDescription className="px-6 text-center">
            <Link to="/login" data-testid="back-to-login-link" className="underline">
              {t('Back to login')}
            </Link>
          </FieldDescription>
        </FieldGroup>
      </form>
    </main>
  )
}

const CooldownButton = ({ seconds, onComplete, label }: { seconds: number; onComplete: () => void; label: string }) => {
  const { secondsRemaining } = useCountdown({ initialCountInSeconds: seconds, onReachingZero: onComplete })

  return (
    <Button data-testid="submit-button" className="w-full" disabled>
      {label} ({Math.ceil(secondsRemaining)}s)
    </Button>
  )
}

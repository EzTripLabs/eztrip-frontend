import { Link } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { EzTripIcon } from '@/components/eztrip-icon'
import { Button } from '@/components/ui/button'
import { FieldDescription, FieldGroup, FieldTitle } from '@/components/ui/field'
import { useCountdown } from '@/hooks/helpers/use-countdown'
import type { useVerifyEmailPageModel } from './page-model'

export const VerifyEmailPageView = ({
  email,
  isConfirmMode,
  isConfirmationPending,
  isConfirmationError,
  isResendPending,
  isResendSuccess,
  isOnCooldown,
  cooldownKey,
  cooldownSeconds,
  stopCooldown,
  resendVerificationEmail,
}: ReturnType<typeof useVerifyEmailPageModel>) => {
  const { t } = useTranslation()

  return (
    <main className="min-h-dvh px-4 py-8 flex items-center justify-center">
      <div className="w-full max-w-140 p-4 flex flex-col items-center gap-4 bg-card border border-border rounded-xl shadow-[0px_10px_18px_0px] shadow-black/50">
        <EzTripIcon className="h-20 w-auto" />

        <FieldGroup className="items-center">
          {isConfirmMode && isConfirmationPending && (
            <>
              <FieldTitle data-testid="verify-email-title">{t('Confirming your email')}</FieldTitle>

              <FieldDescription className="px-4 text-center" data-testid="verify-email-description">
                {t('We are confirming your email...')}
              </FieldDescription>
            </>
          )}

          {isConfirmMode && isConfirmationError && (
            <>
              <FieldTitle data-testid="verify-email-title" className="px-4 text-center">
                {t('Request a new verification email')}
              </FieldTitle>

              <FieldDescription className="px-4 text-center" data-testid="verify-email-description">
                {t('Invalid or expired verification token')}
              </FieldDescription>

              <Button
                data-testid="resend-button"
                className="w-full"
                disabled={isResendPending}
                onClick={resendVerificationEmail}
              >
                {t('Resend verification email')}
              </Button>
            </>
          )}

          {!isConfirmMode && (
            <>
              <FieldTitle data-testid="verify-email-title" className="px-4 text-center">
                {isResendSuccess
                  ? t('We sent a verification link to {{email}}', { email })
                  : t('Request a new verification email')}
              </FieldTitle>

              {isResendSuccess && (
                <FieldDescription className="px-4 text-center" data-testid="verify-email-description">
                  {t('Open your inbox and click the confirmation link to activate your account')}
                </FieldDescription>
              )}

              {isOnCooldown ? (
                <CooldownButton
                  key={cooldownKey}
                  seconds={cooldownSeconds}
                  onComplete={stopCooldown}
                  label={t('Resend verification email')}
                />
              ) : (
                <Button
                  data-testid="resend-button"
                  className="w-full"
                  disabled={isResendPending}
                  onClick={resendVerificationEmail}
                >
                  {t('Resend verification email')}
                </Button>
              )}
            </>
          )}

          <Link
            to="/login"
            search={true}
            data-testid="back-to-login-link"
            className="text-sm text-center text-muted-foreground underline"
          >
            {t('Back to login')}
          </Link>
        </FieldGroup>
      </div>
    </main>
  )
}

const CooldownButton = ({ seconds, onComplete, label }: { seconds: number; onComplete: () => void; label: string }) => {
  const { secondsRemaining } = useCountdown({ initialCountInSeconds: seconds, onReachingZero: onComplete })

  return (
    <Button data-testid="resend-button" className="w-full" disabled>
      {label} ({Math.ceil(secondsRemaining)}s)
    </Button>
  )
}

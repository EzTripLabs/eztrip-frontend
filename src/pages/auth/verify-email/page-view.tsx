import { Link } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { EzTripIcon } from '@/components/eztrip-icon'
import { Button } from '@/components/ui/button'
import { FieldDescription, FieldGroup, FieldTitle } from '@/components/ui/field'
import type { useVerifyEmailPageModel } from './page-model'

export const VerifyEmailPageView = ({
  email,
  isConfirmMode,
  isConfirmationPending,
  isConfirmationError,
  isResendPending,
  isResendSuccess,
  resendVerificationEmail,
}: ReturnType<typeof useVerifyEmailPageModel>) => {
  const { t } = useTranslation()

  return (
    <main className="min-h-dvh px-4 py-8 flex items-center justify-center">
      <div className="w-full max-w-140 p-4 flex flex-col items-center gap-4 bg-card border border-border rounded-xl shadow-[0px_10px_18px_0px] shadow-black/50">
        <EzTripIcon className="h-20 w-auto" />

        {isConfirmMode && isConfirmationPending && (
          <FieldGroup className="items-center">
            <FieldTitle data-testid="verify-email-title">{t('Confirming your email')}</FieldTitle>

            <FieldDescription className="px-4 text-center" data-testid="verify-email-description">
              {t('We are confirming your email...')}
            </FieldDescription>
          </FieldGroup>
        )}

        {isConfirmMode && isConfirmationError && (
          <FieldGroup className="items-center">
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

            <Link
              to="/login"
              data-testid="back-to-login-link"
              className="text-sm text-center text-muted-foreground underline"
            >
              {t('Back to login')}
            </Link>
          </FieldGroup>
        )}

        {!isConfirmMode && isResendSuccess && (
          <FieldGroup className="items-center">
            <FieldTitle data-testid="verify-email-title" className="px-4 text-center">
              {t('We sent a verification link to {{email}}', { email })}
            </FieldTitle>

            <FieldDescription className="px-4 text-center" data-testid="verify-email-description">
              {t('Open your inbox and click the confirmation link to activate your account')}
            </FieldDescription>

            <Link
              to="/login"
              data-testid="back-to-login-link"
              className="text-sm text-center text-muted-foreground underline"
            >
              {t('Back to login')}
            </Link>
          </FieldGroup>
        )}

        {!isConfirmMode && !isResendSuccess && (
          <FieldGroup className="items-center">
            <FieldTitle data-testid="verify-email-title" className="px-4 text-center">
              {t('Request a new verification email')}
            </FieldTitle>

            <Button
              data-testid="resend-button"
              className="w-full"
              disabled={isResendPending}
              onClick={resendVerificationEmail}
            >
              {t('Resend verification email')}
            </Button>

            <Link
              to="/login"
              data-testid="back-to-login-link"
              className="text-sm text-center text-muted-foreground underline"
            >
              {t('Back to login')}
            </Link>
          </FieldGroup>
        )}
      </div>
    </main>
  )
}

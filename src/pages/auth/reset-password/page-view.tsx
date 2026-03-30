import { Link } from '@tanstack/react-router'
import { useId } from 'react'
import { useTranslation } from 'react-i18next'
import { EzTripIcon } from '@/components/eztrip-icon'
import { Button } from '@/components/ui/button'
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import type { useResetPasswordPageModel } from './page-model'

export const ResetPasswordPageView = ({
  register,
  errors,
  isPending,
  hasToken,
  handleSubmit,
}: ReturnType<typeof useResetPasswordPageModel>) => {
  const { t } = useTranslation()
  const passwordId = useId()
  const confirmPasswordId = useId()

  return (
    <main className="h-dvh px-4 flex items-center justify-center">
      <form
        className="w-full max-w-140 p-4 flex flex-col items-center gap-4 bg-card border border-border rounded-xl shadow-[0px_10px_18px_0px] shadow-black/50"
        onSubmit={handleSubmit}
      >
        <EzTripIcon className="h-20 w-auto" />

        <h1>{t('Reset your password')}</h1>

        <FieldGroup>
          <FieldDescription className="px-2 text-center">
            {hasToken ? t('Enter your new password below') : t('Invalid or expired password reset token')}
          </FieldDescription>

          {hasToken && (
            <>
              <Field>
                <FieldLabel htmlFor={passwordId}>{t('New Password')}</FieldLabel>
                <Input
                  id={passwordId}
                  type="password"
                  autoComplete="new-password"
                  data-testid="password-input"
                  {...register('password')}
                />
                <FieldError data-testid="password-error">{t(errors.password?.message ?? '')}</FieldError>
              </Field>

              <Field>
                <FieldLabel htmlFor={confirmPasswordId}>{t('Confirm new password')}</FieldLabel>
                <Input
                  id={confirmPasswordId}
                  type="password"
                  autoComplete="new-password"
                  data-testid="confirm-password-input"
                  {...register('confirmPassword')}
                />
                <FieldError data-testid="confirm-password-error">{t(errors.confirmPassword?.message ?? '')}</FieldError>
              </Field>

              <Button data-testid="submit-button" className="w-full" disabled={!hasToken || isPending}>
                {t('Reset password')}
              </Button>
            </>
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

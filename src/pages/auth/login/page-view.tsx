import { Link } from '@tanstack/react-router'
import { useId } from 'react'
import { useTranslation } from 'react-i18next'
import { EzTripIcon } from '@/components/eztrip-icon'
import { GoogleIcon } from '@/components/google-icon'
import { LegalFooter } from '@/components/legal-footer'
import { Button } from '@/components/ui/button'
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import type { useLoginPageModel } from './page-model'

export const LoginPageView = ({
  register,
  handleSubmit,
  fieldErrors,
  errorMessage,
  isPending,
  continueWithGoogle,
}: ReturnType<typeof useLoginPageModel>) => {
  const { t } = useTranslation()

  const emailId = useId()
  const passwordId = useId()

  return (
    <main className="h-dvh px-4 flex items-center justify-center">
      <form
        className="w-full max-w-140 p-4 flex flex-col items-center gap-4 bg-card border border-border rounded-xl shadow-[0px_10px_18px_0px] shadow-black/50"
        onSubmit={handleSubmit}
        data-testid="login-form"
      >
        <Link to="/" className="shrink-0">
          <EzTripIcon className="h-20 w-auto" />
        </Link>

        <h1>{t('Login to your account')}</h1>

        <FieldGroup>
          <Field>
            <FieldLabel htmlFor={emailId}>{t('Email')}</FieldLabel>

            <Input
              id={emailId}
              type="email"
              autoComplete="email"
              placeholder="m@example.com"
              data-testid="email-input"
              {...register('email')}
            />

            <FieldError data-testid="email-error">{t(fieldErrors.email?.message ?? '')}</FieldError>
          </Field>

          <Field>
            <FieldLabel htmlFor={passwordId}>{t('Password')}</FieldLabel>

            <Input
              id={passwordId}
              type="password"
              autoComplete="current-password"
              data-testid="password-input"
              {...register('password')}
            />

            <FieldError data-testid="password-error">{t(fieldErrors.password?.message ?? '')}</FieldError>
          </Field>

          {errorMessage && <FieldError>{t(errorMessage)}</FieldError>}

          <Link
            to="/forgot-password"
            data-testid="forgot-password-link"
            className="self-end text-sm text-muted-foreground underline"
          >
            {t('Forgot your password?')}
          </Link>

          <Button data-testid="submit-button" className="w-full" disabled={isPending}>
            {t('Login')}
          </Button>

          <Button
            type="button"
            variant="secondary"
            data-testid="google-sign-in-button"
            className="w-full"
            onClick={continueWithGoogle}
          >
            <GoogleIcon className="size-5 shrink-0" />

            {t('Continue with Google')}
          </Button>

          <FieldDescription className="px-6 text-center">
            {t("Don't have an account?")}{' '}
            <Link to="/register" data-testid="register-link" className="underline">
              {t('Sign up')}
            </Link>
          </FieldDescription>
        </FieldGroup>

        <LegalFooter />
      </form>
    </main>
  )
}

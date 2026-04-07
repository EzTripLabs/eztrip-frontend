import { Link } from '@tanstack/react-router'
import { useId } from 'react'
import { useTranslation } from 'react-i18next'
import { EzTripIcon } from '@/components/eztrip-icon'
import { GoogleIcon } from '@/components/google-icon'
import { Button } from '@/components/ui/button'
import { Field, FieldDescription, FieldError, FieldGroup } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import type { useRegisterPageModel } from './page-model'

export const RegisterPageView = ({
  register,
  handleSubmit,
  errors,
  isPending,
  continueWithGoogle,
}: ReturnType<typeof useRegisterPageModel>) => {
  const { t } = useTranslation()

  const nameId = useId()
  const emailId = useId()
  const passwordId = useId()
  const confirmPasswordId = useId()

  return (
    <main className="h-dvh px-4 flex items-center justify-center">
      <form
        className="w-full max-w-140 p-4 flex flex-col items-center gap-4 bg-card border border-border rounded-xl shadow-[0px_10px_18px_0px] shadow-black/50"
        onSubmit={handleSubmit}
        data-testid="register-form"
      >
        <EzTripIcon className="h-20 w-auto" />

        <h1>{t('Create your account')}</h1>

        <FieldGroup>
          <Field>
            <Label htmlFor={nameId}>{t('Name')}</Label>

            <Input
              id={nameId}
              type="name"
              autoComplete="name"
              autoCapitalize="words"
              placeholder="John Doe"
              data-testid="name-input"
              {...register('name')}
            />

            <FieldError data-testid="name-error">{t(errors.name?.message ?? '')}</FieldError>
          </Field>

          <Field>
            <Label htmlFor={emailId}>{t('Email')}</Label>

            <Input
              id={emailId}
              type="email"
              autoComplete="email"
              placeholder="m@example.com"
              data-testid="email-input"
              {...register('email')}
            />

            <FieldError data-testid="email-error">{t(errors.email?.message ?? '')}</FieldError>
          </Field>

          <Field>
            <Label htmlFor={passwordId}>{t('Password')}</Label>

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
            <Label htmlFor={confirmPasswordId}>{t('Confirm Password')}</Label>

            <Input
              id={confirmPasswordId}
              type="password"
              autoComplete="new-password"
              data-testid="confirm-password-input"
              {...register('confirmPassword')}
            />

            <FieldError data-testid="confirm-password-error">{t(errors.confirmPassword?.message ?? '')}</FieldError>
          </Field>

          <Button data-testid="submit-button" className="w-full" disabled={isPending}>
            {t('Create Account')}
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
            {t('Already have an account?')}{' '}
            <Link to="/login" data-testid="login-link" className="underline">
              {t('Sign in')}
            </Link>
          </FieldDescription>
        </FieldGroup>
      </form>
    </main>
  )
}

import { Link } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { EzTripIcon } from '@/components/eztrip-icon'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import type { useRegisterPageModel } from './page.model'

export const RegisterPageView = ({ register, handleSubmit, errors }: ReturnType<typeof useRegisterPageModel>) => {
  const { t } = useTranslation()

  return (
    <main className="h-dvh px-4 flex items-center justify-center">
      <form
        data-testid="login-form"
        className="w-full p-4 flex flex-col items-center gap-4 bg-card border border-border rounded-xl"
        onSubmit={handleSubmit}
      >
        <EzTripIcon className="h-20 w-auto" />

        <h1 data-testid="login-title">{t('Login to your account')}</h1>

        <fieldset className="w-full">
          <Input data-testid="name-input" type="name" placeholder={t('Name')} {...register('name')} />

          {errors.name?.message && (
            <div data-testid="name-error" className="px-3 text-sm text-destructive">
              {t(errors.name?.message)}
            </div>
          )}
        </fieldset>

        <fieldset className="w-full">
          <Input data-testid="email-input" type="email" placeholder={t('Email')} {...register('email')} />

          {errors.email?.message && (
            <div data-testid="email-error" className="px-3 text-sm text-destructive">
              {t(errors.email?.message)}
            </div>
          )}
        </fieldset>

        <fieldset className="w-full">
          <Input data-testid="password-input" type="password" placeholder={t('Password')} {...register('password')} />

          {errors.password?.message && (
            <div data-testid="password-error" className="px-3 text-sm text-destructive">
              {t(errors.password?.message)}
            </div>
          )}
        </fieldset>

        <fieldset className="w-full">
          <Input
            data-testid="password-confirmation-input"
            type="password"
            placeholder={t('Confirm Password')}
            {...register('password')}
          />

          {errors.password?.message && (
            <div data-testid="password-error" className="px-3 text-sm text-destructive">
              {t(errors.password?.message)}
            </div>
          )}
        </fieldset>

        <Button data-testid="submit-button" className="w-full">
          {t('Login')}
        </Button>

        <p className="text-accent-foreground">
          {t('Already have an account?')}{' '}
          <Link to="/login" data-testid="register-link" className="underline">
            {t('Sign in')}
          </Link>
        </p>
      </form>
    </main>
  )
}

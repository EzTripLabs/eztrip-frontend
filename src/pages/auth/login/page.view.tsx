import { Link } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { EzTripIcon } from '@/components/eztrip-icon'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import type { useLoginPageModel } from './page.model'

export const LoginPageView = ({ register, handleSubmit, errors, isPending }: ReturnType<typeof useLoginPageModel>) => {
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

        <Button data-testid="submit-button" className="w-full" disabled={isPending}>
          {t('Login')}
        </Button>

        <p className="text-accent-foreground">
          {t("Don't have an account?")}{' '}
          <Link to="/register" data-testid="register-link" className="underline">
            {t('Sign up')}
          </Link>
        </p>
      </form>
    </main>
  )
}

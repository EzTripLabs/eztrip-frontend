import { Link } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { EzTripIcon } from '@/components/eztrip-icon'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import type { useLoginPageModel } from './page.model'

export const LoginPageView = ({ register, handleSubmit, errors }: ReturnType<typeof useLoginPageModel>) => {
  const { t } = useTranslation()

  return (
    <main className="h-dvh px-4 flex items-center justify-center">
      <form
        className="w-full p-4 flex flex-col items-center gap-4 bg-card border border-border rounded-xl"
        onSubmit={handleSubmit}
      >
        <EzTripIcon className="h-20 w-auto" />

        <h1>{t('Login to your account')}</h1>

        <fieldset className="w-full">
          <Input type="email" placeholder={t('Email')} {...register('email')} />

          {errors.email?.message && <div className="px-3 text-sm text-destructive">{t(errors.email?.message)}</div>}
        </fieldset>

        <fieldset className="w-full">
          <Input type="password" placeholder={t('Password')} {...register('password')} />

          {errors.password?.message && (
            <div className="px-3 text-sm text-destructive">{t(errors.password?.message)}</div>
          )}
        </fieldset>

        <Button className="w-full">{t('Login')}</Button>

        <p className="text-accent-foreground">
          {t("Don't have an account?")}{' '}
          <Link to="/register" className="underline">
            {t('Sign up')}
          </Link>
        </p>
      </form>
    </main>
  )
}

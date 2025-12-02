import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import type { useTripsPageModel } from './page-model'

export const TripsPageView = ({ user, handleLogout }: ReturnType<typeof useTripsPageModel>) => {
  const { t } = useTranslation()

  return (
    <div className="flex flex-col">
      <header className="p-4 border-b border-border">
        <h1 className="text-2xl font-bold">Trips Page</h1>
      </header>

      <main className="p-4">
        {user && <p>Welcome, {user.name}!</p>}

        <Button type="button" onClick={() => handleLogout()}>
          {t('Logout')}
        </Button>
      </main>
    </div>
  )
}

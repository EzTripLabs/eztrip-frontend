import { useTranslation } from 'react-i18next'
import type { useRegisterPageModel } from './page.model'

export const RegisterPageView = ({ state, setState }: ReturnType<typeof useRegisterPageModel>) => {
  const { t } = useTranslation()
  return (
    <div>
      Register Page {state}{' '}
      <button type="button" onClick={() => setState(prev => prev + 1)}>
        increase count
      </button>
      <p>
        exemplo de tradução
        {t('Trips')}
      </p>
    </div>
  )
}

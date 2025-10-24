import type { useRegisterPageModel } from './page.model'

export const RegisterPageView = ({ state, setState }: ReturnType<typeof useRegisterPageModel>) => {
  return (
    <div>
      Register Page {state}{' '}
      <button type="button" onClick={() => setState(prev => prev + 1)}>
        increase count
      </button>
    </div>
  )
}

import type { useLoginPageModel } from './page.model'

export const LoginPageView = ({ state, setState }: ReturnType<typeof useLoginPageModel>) => {
  return (
    <div>
      Login Page {state}{' '}
      <button type="button" onClick={() => setState(prev => prev + 1)}>
        increase count
      </button>
    </div>
  )
}

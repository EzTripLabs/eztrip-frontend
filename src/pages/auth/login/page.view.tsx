import type { useLoginPageModel } from './page.model'

export const LoginPageView = ({
  state,
  setState,
  count,
  increment,
  decrement,
}: ReturnType<typeof useLoginPageModel>) => {
  return (
    <div>
      Login Page {state}{' '}
      <button type="button" onClick={() => setState(prev => prev + 1)}>
        increase count
      </button>
      <div className="p-2 border rounded-xl">
        <p>Contador global: {count}</p>
        <button type="button" className="mr-2 px-2 py-1 bg-blue-500 text-white rounded" onClick={increment}>
          Incrementar
        </button>
        <button type="button" className="px-2 py-1 bg-red-500 text-white rounded" onClick={decrement}>
          Decrementar
        </button>
      </div>
    </div>
  )
}

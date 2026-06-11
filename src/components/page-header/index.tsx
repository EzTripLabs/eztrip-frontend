import { Link, type RegisteredRouter, useCanGoBack, useRouter, type ValidateLinkOptions } from '@tanstack/react-router'
import { ArrowLeftIcon } from 'lucide-react'

type PageHeaderProps<TRouter extends RegisteredRouter = RegisteredRouter, TOptions = unknown> = {
  title?: string
  goBackTo?: ValidateLinkOptions<TRouter, TOptions>['to']
  rightComponent?: React.ReactNode
  historyGoBackBehavior?: boolean
}

export function PageHeader({ title, goBackTo = '..', rightComponent, historyGoBackBehavior = false }: PageHeaderProps) {
  const router = useRouter()
  const canGoBack = useCanGoBack()

  const goBack = () => (canGoBack ? router.history.back() : router.navigate({ to: goBackTo, resetScroll: false }))

  return (
    <header className="h-16 w-full grid grid-cols-[4rem_1fr_4rem] items-center border-b border-border">
      {historyGoBackBehavior && (
        <button type="button" className="size-16 flex items-center justify-center" onClick={goBack}>
          <ArrowLeftIcon className="size-6 shrink-0" />
        </button>
      )}

      {!historyGoBackBehavior && (
        <Link to={goBackTo} resetScroll={false} className="size-16 flex items-center justify-center">
          <ArrowLeftIcon className="size-6 shrink-0" />
        </Link>
      )}

      <h1 className="text-center text-lg font-semibold truncate">{title}</h1>

      <div className="pr-4 flex items-center justify-center">{rightComponent}</div>
    </header>
  )
}

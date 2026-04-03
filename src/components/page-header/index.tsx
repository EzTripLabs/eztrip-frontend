import { Link, type RegisteredRouter, type ValidateLinkOptions } from '@tanstack/react-router'
import { ArrowLeftIcon } from 'lucide-react'

type PageHeaderProps<TRouter extends RegisteredRouter = RegisteredRouter, TOptions = unknown> = {
  title?: string
  goBackTo?: ValidateLinkOptions<TRouter, TOptions>['to']
  rightComponent?: React.ReactNode
}

export function PageHeader({ title, goBackTo = '..', rightComponent }: PageHeaderProps) {
  return (
    <header className="h-16 w-full grid grid-cols-[4rem_1fr_4rem] items-center border-b border-border">
      <Link to={goBackTo} className="size-16 flex items-center justify-center">
        <ArrowLeftIcon className="size-6 shrink-0" />
      </Link>

      <h1 className="text-center text-xl font-semibold truncate">{title}</h1>

      <div className="pr-4 flex items-center justify-center">{rightComponent}</div>
    </header>
  )
}

import type { LucideProps } from 'lucide-react'
import { Button } from '@/components/ui/button'

type TripFeedCardProps = {
  testId: string
  state: string
  icon: React.ElementType<LucideProps>
  label: string
  title: string
  description: string
  meta: string
  primaryAction: {
    label: string
    onClick: () => void
    testId: string
  }
  secondaryAction?: {
    label: string
    onClick: () => void | Promise<void>
    testId: string
    disabled?: boolean
  }
}

export const TripFeedCard = ({
  testId,
  state,
  icon: Icon,
  label,
  title,
  description,
  meta,
  primaryAction,
  secondaryAction,
}: TripFeedCardProps) => {
  return (
    <article
      className="rounded-2xl bg-linear-to-br from-card to-accent/40 backdrop-blur-md p-4 shadow-sm"
      data-testid={testId}
      data-state={state}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1 space-y-1.5">
          <span className="text-xs text-muted-foreground">{label}</span>
          <h3 className="text-base font-semibold leading-tight">{title}</h3>
        </div>

        <div className="rounded-full bg-secondary p-2.5">
          <Icon className="size-5 text-primary" />
        </div>
      </div>

      <p className="mt-3 text-sm text-muted-foreground">{description}</p>

      <p className="mt-3 text-sm" data-testid={`${testId}-meta`}>
        {meta}
      </p>

      <div className="mt-4 flex flex-wrap gap-2">
        <Button type="button" size="sm" onClick={primaryAction.onClick} data-testid={primaryAction.testId}>
          {primaryAction.label}
        </Button>

        {secondaryAction && (
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={secondaryAction.onClick}
            disabled={secondaryAction.disabled}
            data-testid={secondaryAction.testId}
          >
            {secondaryAction.label}
          </Button>
        )}
      </div>
    </article>
  )
}

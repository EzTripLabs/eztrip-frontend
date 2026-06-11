import { useTranslation } from 'react-i18next'
import { Badge } from '@/components/ui/badge'

type EventMetadataCardProps = {
  isOngoing: boolean
  isPast: boolean
  eventTypeLabel: string | null
  avgCost: string | undefined
}

const costConfig: Record<string, { labelKey: string; className: string }> = {
  low: {
    labelKey: 'Low',
    className: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400',
  },
  medium: {
    labelKey: 'Medium',
    className: 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-400',
  },
  high: {
    labelKey: 'High',
    className: 'bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-400',
  },
}

export const EventMetadataCard = ({ isOngoing, isPast, eventTypeLabel, avgCost }: EventMetadataCardProps) => {
  const { t } = useTranslation()
  const cost = avgCost ? costConfig[avgCost] : undefined
  const hasAnyContent = isOngoing || isPast || eventTypeLabel || cost

  if (!hasAnyContent) {
    return null
  }

  return (
    <section data-testid="event-metadata-card" className="bg-card rounded-lg border p-4 shadow-sm flex flex-col gap-3">
      <span className="text-base font-medium">{t('About')}</span>

      <div className="grid grid-cols-[auto_1fr] gap-3">
        {isPast && (
          <div data-testid="metadata-status" className="max-w-max col-span-2 grid grid-cols-subgrid items-center">
            <span className="max-w-max text-sm text-muted-foreground">{t('Status')}:</span>
            <Badge variant="secondary">{t('Past')}</Badge>
          </div>
        )}

        {isOngoing && (
          <div data-testid="metadata-status" className="max-w-max col-span-2 grid grid-cols-subgrid items-center">
            <span className="max-w-max text-sm text-muted-foreground">{t('Status')}:</span>
            <Badge variant="default">{t('Happening now')}</Badge>
          </div>
        )}

        {eventTypeLabel && (
          <div data-testid="metadata-type" className="max-w-max col-span-2 grid grid-cols-subgrid items-center">
            <span className="max-w-max text-sm text-muted-foreground">{t('Type')}:</span>
            <Badge variant="outline">{eventTypeLabel}</Badge>
          </div>
        )}

        {cost && (
          <div data-testid="metadata-cost" className="max-w-max col-span-2 grid grid-cols-subgrid items-center">
            <span className="max-w-max text-sm text-muted-foreground">{t('Estimated cost')}:</span>

            <Badge className={cost.className}>{t(cost.labelKey)}</Badge>
          </div>
        )}
      </div>
    </section>
  )
}

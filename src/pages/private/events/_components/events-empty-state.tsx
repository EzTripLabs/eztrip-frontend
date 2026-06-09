import { Link } from '@tanstack/react-router'
import { MapIcon, PlusIcon, SparklesIcon } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import { Spinner } from '@/components/ui/spinner'

type EventsEmptyStateProps = {
  onGenerate: () => void
  isGenerating: boolean
  showActions: boolean
}

export const EventsEmptyState = ({ onGenerate, isGenerating, showActions }: EventsEmptyStateProps) => {
  const { t } = useTranslation()

  return (
    <div className="flex-1 flex flex-col items-center justify-center gap-6 px-6 py-8">
      <div className="flex flex-col items-center gap-3">
        <div className="p-5 bg-secondary rounded-full">
          <MapIcon className="size-14 text-primary stroke-1" />
        </div>

        <h2 className="text-lg font-semibold text-center">{t('No event yet')}</h2>

        {showActions && (
          <p className="text-sm text-muted-foreground text-center max-w-xs">
            {t('Generate an event with AI or add places manually to start planning your trip.')}
          </p>
        )}
      </div>

      {showActions && (
        <div className="w-full max-w-xs flex flex-row gap-3">
          <Link to="/trips/$tripId/events/add" from="/trips/$tripId/events" params={true} className="flex-1">
            <Button size="lg" className="w-full gap-2">
              <PlusIcon className="size-4" />

              <span>{t('Add event')}</span>
            </Button>
          </Link>

          <Button
            size="icon-lg"
            variant="outline"
            aria-label={t('Generate with AI')}
            title={t('Generate with AI')}
            onClick={onGenerate}
            disabled={isGenerating}
          >
            {isGenerating ? <Spinner className="size-4" /> : <SparklesIcon className="size-4" />}
          </Button>
        </div>
      )}
    </div>
  )
}

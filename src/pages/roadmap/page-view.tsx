import { ArrowLeftIcon, CalendarDaysIcon, MapIcon, SparklesIcon } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { Spinner } from '@/components/ui/spinner'
import { cn } from '@/lib/utils'
import type { RoadmapDay, RoadmapPlace } from '@/types/roadmap-types'
import type { useRoadmapPageModel } from './page-model'

export const RoadmapPageView = ({ navigate, roadmap, isLoading, sortedDays, generateRoadmap, isGenerating }: ReturnType<typeof useRoadmapPageModel>) => {
  const { t } = useTranslation()

  if (isLoading) {
    return <RoadmapPageLoading navigate={navigate} />
  }

  return (
    <div className="w-full h-full flex flex-col items-center overflow-y-hidden">
      <header className="h-16 px-4 py-2 w-full flex items-center justify-between border-b border-border shrink-0">
        <div className="flex items-center gap-1">
          <button type="button" onClick={() => navigate({ to: '..' })}>
            <ArrowLeftIcon className="size-6" />
          </button>

          <h1 className="text-xl font-semibold">{t('Trip')}</h1>
        </div>
      </header>

      {!roadmap || roadmap.content.data.length === 0 ? (
        <RoadmapEmpty onGenerate={generateRoadmap} isGenerating={isGenerating} />
      ) : (
        <main className="w-full flex-1 overflow-y-auto">
          <div className="px-4 py-4 flex flex-col gap-6">
            {sortedDays.map(day => (
              <DaySection key={day.date} day={day} />
            ))}
          </div>
        </main>
      )}
    </div>
  )
}

const RoadmapEmpty = ({ onGenerate, isGenerating }: { onGenerate: () => void; isGenerating: boolean }) => {
  const { t } = useTranslation()

  return (
    <div className="flex-1 flex flex-col items-center justify-center gap-6 px-8 py-12">
      <div className="flex flex-col items-center gap-3">
        <div className="p-5 bg-secondary rounded-full">
          <MapIcon className="size-14 text-primary stroke-1" />
        </div>

        <h2 className="text-lg font-semibold text-center">{t('No roadmap yet')}</h2>

        <p className="text-sm text-muted-foreground text-center">
          {t('Generate a personalized roadmap for your trip with AI. We will suggest places and activities based on your trip details.')}
        </p>
      </div>

      <Button size="lg" className="w-full max-w-xs gap-2" onClick={onGenerate} disabled={isGenerating}>
        {isGenerating ? <Spinner className="size-4" /> : <SparklesIcon className="size-4" />}

        <span>{isGenerating ? t('Generating...') : t('Generate roadmap')}</span>
      </Button>
    </div>
  )
}

const DaySection = ({ day }: { day: RoadmapDay }) => {
  return (
    <section className="flex flex-col gap-3">
      <div className="flex items-center gap-2">
        <div className="flex items-center gap-1.5 bg-primary/10 text-primary px-3 py-1.5 rounded-full">
          <CalendarDaysIcon className="size-3.5 shrink-0" />

          <span className="text-xs font-semibold">{day.date}</span>
        </div>

        <div className="flex-1 h-px bg-border" />
      </div>

      <div className="flex flex-col gap-3">
        {day.places.map((place, index) => (
          <PlaceCard key={`${day.date}-${index}`} place={place} index={index} />
        ))}
      </div>
    </section>
  )
}

const costConfig = {
  low: {
    label: '$',
    className: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400',
  },
  medium: {
    label: '$$',
    className: 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-400',
  },
  high: {
    label: '$$$',
    className: 'bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-400',
  },
}

const PlaceCard = ({ place, index }: { place: RoadmapPlace; index: number }) => {
  const cost = costConfig[place.avg_cost]

  return (
    <div className="relative flex gap-3">
      <div className="flex flex-col items-center shrink-0">
        <div className="size-7 rounded-full bg-primary flex items-center justify-center shrink-0">
          <span className="text-xs font-bold text-primary-foreground">{index + 1}</span>
        </div>

        <div className="w-px flex-1 bg-border mt-1" />
      </div>

      <div className="flex-1 pb-1 mb-2">
        <div className="w-full bg-card rounded-2xl p-4 flex flex-col gap-2 shadow-sm">
          <div className="flex items-start justify-between gap-2">
            <h3 className="text-sm font-semibold leading-snug flex-1">{place.title}</h3>

            <span className={cn('shrink-0 text-xs font-medium px-2 py-0.5 rounded-full', cost.className)}>
              {cost.label}
            </span>
          </div>

          <p className="text-xs text-muted-foreground leading-relaxed">{place.description}</p>
        </div>
      </div>
    </div>
  )
}

const RoadmapPageLoading = ({ navigate }: { navigate: ReturnType<typeof useRoadmapPageModel>['navigate'] }) => {
  const { t } = useTranslation()

  return (
    <div className="w-full h-full flex flex-col items-center overflow-y-hidden">
      <header className="h-16 px-4 py-2 w-full flex items-center justify-between border-b border-border shrink-0">
        <div className="flex items-center gap-1">
          <button type="button" onClick={() => navigate({ to: '..' })}>
            <ArrowLeftIcon className="size-6" />
          </button>

          <h1 className="text-xl font-semibold">{t('Trip')}</h1>
        </div>
      </header>

      <main className="w-full flex-1 overflow-y-auto">
        <div className="px-4 py-4 flex flex-col gap-6">
          {Array.from({ length: 3 }, (_, i) => (
            <div key={i.toString()} className="flex flex-col gap-3">
              <Skeleton className="h-7 w-36 rounded-full" />

              <div className="flex flex-col gap-3">
                {Array.from({ length: 2 }, (_, j) => (
                  <Skeleton key={j.toString()} className="h-28 w-full rounded-2xl" />
                ))}
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  )
}

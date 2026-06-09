import { Link, useNavigate } from '@tanstack/react-router'
import { CalendarPlusIcon, SparklesIcon } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { PageHeader } from '@/components/page-header'
import { Button } from '@/components/ui/button'
import { EventDaySection } from './_components/event-day-section'
import { EventsEmptyState } from './_components/events-empty-state'
import { EventsPageLoading } from './_components/events-page-loading'
import { GenerateEventsDrawer } from './_components/generate-events-drawer'
import type { useEventsPageModel } from './page-model'

export const EventsPageView = ({
  tripSummary,
  isTripLoading,
  events,
  canAddEvent,
  isEventsLoading,
  eventsGroupedByDay,
  generateEvents,
  isGenerating,
  isGenerateDrawerOpen,
  setIsGenerateDrawerOpen,
  participants,
}: ReturnType<typeof useEventsPageModel>) => {
  const { t } = useTranslation()
  const navigate = useNavigate()

  if (isEventsLoading) {
    return <EventsPageLoading />
  }

  if (!tripSummary && !isTripLoading) {
    navigate({ to: '/trips/$tripId/not-found', params: params => params, from: '/trips/$tripId/events' })
    return
  }

  const hasEvent = events.length > 0

  return (
    <div className="w-full h-full flex flex-col items-center overflow-y-hidden">
      <PageHeader title={t('Events')} />

      {!hasEvent && (
        <EventsEmptyState
          onGenerate={() => setIsGenerateDrawerOpen(true)}
          isGenerating={isGenerating}
          showActions={canAddEvent}
        />
      )}

      {hasEvent && (
        <main className="w-full max-w-4xl flex-1 overflow-y-auto scrollbar-hidden">
          <div className="px-4 pt-4 pb-36 flex flex-col">
            {eventsGroupedByDay.map(day => (
              <EventDaySection key={day.date} day={day} participants={participants} />
            ))}
          </div>
        </main>
      )}

      {hasEvent && canAddEvent && (
        <>
          <Button
            type="button"
            variant="secondary"
            size="icon-xl"
            className="fixed bottom-22 right-5 shrink-0 shadow-xl"
            onClick={() => setIsGenerateDrawerOpen(true)}
            data-testid="plan-trip-button"
          >
            <SparklesIcon className="shrink-0" />
          </Button>

          <Link to="/trips/$tripId/events/add" from="/trips/$tripId/events" className="fixed bottom-5 right-5">
            <Button
              type="button"
              variant="default"
              size="icon-xl"
              className="shrink-0 shadow-xl"
              data-testid="plan-trip-button"
            >
              <CalendarPlusIcon className="shrink-0" />
            </Button>
          </Link>
        </>
      )}

      <GenerateEventsDrawer
        isOpen={isGenerateDrawerOpen}
        onOpenChange={setIsGenerateDrawerOpen}
        onSubmit={values =>
          generateEvents({
            startAt: values.startAt.toISOString(),
            endAt: values.endAt.toISOString(),
            eventsPerDay: values.eventsPerDay,
            eventTypes: values.eventTypes,
          })
        }
        isGenerating={isGenerating}
        tripStartAt={tripSummary?.startAt}
        tripEndAt={tripSummary?.endAt}
      />
    </div>
  )
}

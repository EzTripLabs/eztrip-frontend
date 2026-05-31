import { useNavigate } from '@tanstack/react-router'
import { PlusIcon, SparklesIcon } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { PageHeader } from '@/components/page-header'
import { Button } from '@/components/ui/button'
import { EventDaySection } from './_components/event-day-section'
import { EventFormDrawer } from './_components/event-form-drawer'
import { EventParticipantsManagerDrawer } from './_components/event-participants-manager-drawer'
import { EventsEmptyState } from './_components/events-empty-state'
import { EventsPageLoading } from './_components/events-page-loading'
import { GenerateEventsDrawer } from './_components/generate-events-drawer'
import type { useEventsPageModel } from './page-model'

export const EventsPageView = ({
  tripId,
  tripSummary,
  isTripLoading,
  events,
  canAddEvent,
  canManageEvent,
  isEventsLoading,
  eventsGroupedByDay,
  generateEvents,
  isGenerating,
  isGenerateDrawerOpen,
  setIsGenerateDrawerOpen,
  isEventDrawerOpen,
  setIsEventDrawerOpen,
  editingEvent,
  openAddDrawer,
  openEditDrawer,
  deleteEvent,
  form,
  handleEventFormSubmit,
  isSubmittingForm,
  participants,
  managingParticipantsItem,
  setManagingParticipantsItem,
  addParticipants,
  removeParticipant,
  currentUserId,
  joinEvent,
  leaveEvent,
  isJoiningEvent,
  isLeavingEvent,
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
          onAddManually={openAddDrawer}
          showActions={canAddEvent}
        />
      )}

      {hasEvent && (
        <main className="w-full flex-1 overflow-y-auto">
          <div className="px-4 py-4 flex flex-col gap-6">
            {eventsGroupedByDay.map(day => (
              <EventDaySection
                key={day.date}
                day={day}
                participants={participants}
                canManageEvent={canManageEvent}
                onSelect={event =>
                  navigate({ to: '/trips/$tripId/events/$eventId', params: { tripId, eventId: event.id } })
                }
                onEdit={openEditDrawer}
                onDelete={deleteEvent}
                onManageParticipants={setManagingParticipantsItem}
                currentUserId={currentUserId}
                onJoin={joinEvent}
                onLeave={leaveEvent}
                isJoiningEvent={isJoiningEvent}
                isLeavingEvent={isLeavingEvent}
              />
            ))}
          </div>
        </main>
      )}

      {hasEvent && canAddEvent && (
        <section className="w-full p-4 flex flex-row gap-2">
          <Button className="flex-1" onClick={openAddDrawer}>
            <PlusIcon className="size-4" />
            {t('Add event')}
          </Button>

          <Button
            variant="outline"
            size="icon"
            aria-label={t('Generate with AI')}
            title={t('Generate with AI')}
            onClick={() => setIsGenerateDrawerOpen(true)}
          >
            <SparklesIcon className="size-4" />
          </Button>
        </section>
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

      <EventFormDrawer
        isOpen={isEventDrawerOpen}
        onOpenChange={setIsEventDrawerOpen}
        form={form}
        onSubmit={handleEventFormSubmit}
        isSubmitting={isSubmittingForm}
        isEditing={!!editingEvent}
        participants={participants}
        tripStartAt={tripSummary?.startAt}
        tripEndAt={tripSummary?.endAt}
      />

      <EventParticipantsManagerDrawer
        event={managingParticipantsItem}
        onClose={() => setManagingParticipantsItem(null)}
        participants={participants}
        onAdd={(eventId, userIds) => addParticipants({ eventId, userIds })}
        onRemove={(eventId, userId) => removeParticipant({ eventId, userId })}
      />
    </div>
  )
}

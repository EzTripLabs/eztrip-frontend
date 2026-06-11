import { QueryClient } from '@tanstack/react-query'
import { describe, expect, it, vi } from 'vitest'
import type { EventDetail, EventSummary } from '@/types/event-types'
import { QueryKeys } from '@/types/query-keys'
import type { RealTimeHandlerResources } from '..'
import { eventCreatedHandler } from './event-created-handler'
import { eventDeletedHandler, markPendingLocalDeletion } from './event-deleted-handler'
import { eventUpdatedHandler } from './event-updated-handler'

const createEventSummary = (overrides: Partial<EventSummary> = {}): EventSummary => ({
  id: 'event-1',
  name: 'Museum visit',
  description: 'Visit the museum',
  address: 'Main street',
  startAt: '2026-07-02T10:00:00.000Z',
  endAt: null,
  metadata: {},
  createdBy: 'user-1',
  participantsIds: ['user-1'],
  ...overrides,
})

const createEventDetail = (overrides: Partial<EventDetail> = {}): EventDetail => ({
  event: createEventSummary(),
  expenses: [],
  ...overrides,
})

const mockResources = (queryClient: QueryClient, pathname = '/trips/trip-1/events') =>
  ({
    queryClient,
    currentUser: { id: 'user-1', name: 'User', language: 'en', avatar: { url: '', initials: 'U', color: '#000' } },
    t: (value: string) => value,
    toast: { success: vi.fn(), info: vi.fn(), error: vi.fn() },
    navigate: vi.fn(),
    location: { pathname },
    sendToServer: vi.fn(),
  }) as unknown as RealTimeHandlerResources

describe('event realtime handlers', () => {
  describe('eventCreatedHandler', () => {
    it('adds a created event to the trip events cache', () => {
      const queryClient = new QueryClient()
      const existingEvent = createEventSummary({ id: 'event-0' })
      const createdEvent = createEventSummary()

      queryClient.setQueryData([QueryKeys.GetEvents, 'trip-1'], [existingEvent])

      eventCreatedHandler({ tripId: 'trip-1', event: createdEvent }, mockResources(queryClient))

      expect(queryClient.getQueryData([QueryKeys.GetEvents, 'trip-1'])).toEqual([existingEvent, createdEvent])
    })

    it('does not duplicate a created event that is already cached', () => {
      const queryClient = new QueryClient()
      const event = createEventSummary()

      queryClient.setQueryData([QueryKeys.GetEvents, 'trip-1'], [event])

      eventCreatedHandler({ tripId: 'trip-1', event }, mockResources(queryClient))

      expect(queryClient.getQueryData([QueryKeys.GetEvents, 'trip-1'])).toEqual([event])
    })

    it('sets the event detail cache when an event is created', () => {
      const queryClient = new QueryClient()
      const createdEvent = createEventSummary()

      eventCreatedHandler({ tripId: 'trip-1', event: createdEvent }, mockResources(queryClient))

      expect(queryClient.getQueryData([QueryKeys.GetEventById, createdEvent.id])).toEqual({
        event: createdEvent,
        expenses: [],
      })
    })
  })

  describe('eventUpdatedHandler', () => {
    it('replaces the matching event when it is updated', () => {
      const queryClient = new QueryClient()
      const existingEvent = createEventSummary()
      const updatedEvent = createEventSummary({ name: 'Updated museum visit', participantsIds: ['user-2'] })

      queryClient.setQueryData([QueryKeys.GetEvents, 'trip-1'], [existingEvent])

      eventUpdatedHandler({ tripId: 'trip-1', event: updatedEvent }, mockResources(queryClient))

      expect(queryClient.getQueryData([QueryKeys.GetEvents, 'trip-1'])).toEqual([updatedEvent])
    })

    it('upserts an updated event that is not cached yet', () => {
      const queryClient = new QueryClient()
      const updatedEvent = createEventSummary()

      queryClient.setQueryData([QueryKeys.GetEvents, 'trip-1'], [])

      eventUpdatedHandler({ tripId: 'trip-1', event: updatedEvent }, mockResources(queryClient))

      expect(queryClient.getQueryData([QueryKeys.GetEvents, 'trip-1'])).toEqual([updatedEvent])
    })

    it('updates the event detail cache when an event is updated', () => {
      const queryClient = new QueryClient()
      const originalDetail = createEventDetail()
      const updatedEvent = createEventSummary({ name: 'Updated museum visit' })

      queryClient.setQueryData([QueryKeys.GetEventById, updatedEvent.id], originalDetail)

      eventUpdatedHandler({ tripId: 'trip-1', event: updatedEvent }, mockResources(queryClient))

      expect(queryClient.getQueryData([QueryKeys.GetEventById, updatedEvent.id])).toEqual({
        event: updatedEvent,
        expenses: originalDetail.expenses,
      })
    })

    it('sets the event detail cache from scratch when no detail data exists yet', () => {
      const queryClient = new QueryClient()
      const updatedEvent = createEventSummary()

      eventUpdatedHandler({ tripId: 'trip-1', event: updatedEvent }, mockResources(queryClient))

      expect(queryClient.getQueryData([QueryKeys.GetEventById, updatedEvent.id])).toEqual({
        event: updatedEvent,
        expenses: [],
      })
    })
  })

  describe('eventDeletedHandler', () => {
    it('removes a deleted event from the trip events cache', () => {
      const queryClient = new QueryClient()
      const deletedEvent = createEventSummary()
      const remainingEvent = createEventSummary({ id: 'event-2' })

      queryClient.setQueryData([QueryKeys.GetEvents, 'trip-1'], [deletedEvent, remainingEvent])

      eventDeletedHandler({ tripId: 'trip-1', eventId: deletedEvent.id }, mockResources(queryClient))

      expect(queryClient.getQueryData([QueryKeys.GetEvents, 'trip-1'])).toEqual([remainingEvent])
    })

    it('removes the deleted event from the detail cache', () => {
      const queryClient = new QueryClient()
      const deletedEvent = createEventSummary()
      const detail = createEventDetail({ event: deletedEvent })

      queryClient.setQueryData([QueryKeys.GetEventById, deletedEvent.id], detail)

      eventDeletedHandler({ tripId: 'trip-1', eventId: deletedEvent.id }, mockResources(queryClient))

      expect(queryClient.getQueryData([QueryKeys.GetEventById, deletedEvent.id])).toBeUndefined()
    })

    it('navigates to events list and shows toast when on the deleted event page', () => {
      const queryClient = new QueryClient()
      const resource = mockResources(queryClient, '/trips/trip-1/events/event-1')

      eventDeletedHandler({ tripId: 'trip-1', eventId: 'event-1' }, resource)

      expect(resource.toast.info).toHaveBeenCalledWith('This event has just been deleted')
      expect(resource.navigate).toHaveBeenCalledWith({ to: '/trips/trip-1/events', replace: true })
    })

    it('does not navigate when on a different page', () => {
      const queryClient = new QueryClient()
      const resource = mockResources(queryClient, '/trips/trip-1/expenses')

      eventDeletedHandler({ tripId: 'trip-1', eventId: 'event-1' }, resource)

      expect(resource.toast.info).not.toHaveBeenCalled()
      expect(resource.navigate).not.toHaveBeenCalled()
    })

    it('skips toast and navigate when deletion was initiated locally', () => {
      const queryClient = new QueryClient()
      const resource = mockResources(queryClient, '/trips/trip-1/events/event-1')

      markPendingLocalDeletion('event-1')
      eventDeletedHandler({ tripId: 'trip-1', eventId: 'event-1' }, resource)

      expect(resource.toast.info).not.toHaveBeenCalled()
      expect(resource.navigate).not.toHaveBeenCalled()
    })
  })
})

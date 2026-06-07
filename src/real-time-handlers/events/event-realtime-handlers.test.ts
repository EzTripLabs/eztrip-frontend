import { QueryClient } from '@tanstack/react-query'
import { describe, expect, it, vi } from 'vitest'
import type { EventSummary } from '@/types/event-types'
import { QueryKeys } from '@/types/query-keys'
import type { RealTimeHandlerResources } from '..'
import { eventCreatedHandler } from './event-created-handler'
import { eventDeletedHandler } from './event-deleted-handler'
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

const mockResources = (queryClient: QueryClient) =>
  ({
    queryClient,
    currentUser: { id: 'user-1', name: 'User', language: 'en', avatar: { url: '', initials: 'U', color: '#000' } },
    t: (value: string) => value,
    toast: { success: vi.fn(), info: vi.fn(), error: vi.fn() },
    navigate: vi.fn(),
    location: { pathname: '/trips/trip-1/events' },
    sendToServer: vi.fn(),
  }) as unknown as RealTimeHandlerResources

describe('event realtime handlers', () => {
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

  it('removes a deleted event from the trip events cache', () => {
    const queryClient = new QueryClient()
    const deletedEvent = createEventSummary()
    const remainingEvent = createEventSummary({ id: 'event-2' })

    queryClient.setQueryData([QueryKeys.GetEvents, 'trip-1'], [deletedEvent, remainingEvent])

    eventDeletedHandler({ tripId: 'trip-1', eventId: deletedEvent.id }, mockResources(queryClient))

    expect(queryClient.getQueryData([QueryKeys.GetEvents, 'trip-1'])).toEqual([remainingEvent])
  })
})

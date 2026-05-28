import { QueryClient } from '@tanstack/react-query'
import { describe, expect, it, vi } from 'vitest'
import type { ParticipantSummary } from '@/types/participant-types'
import { QueryKeys } from '@/types/query-keys'
import type { TripSummary } from '@/types/trip-types'
import type { RealTimeHandlerResources } from '..'
import { participantRemovedHandler } from './participant-removed-handler'

const createParticipantSummary = (overrides: Partial<ParticipantSummary> = {}): ParticipantSummary => ({
  tripId: 'trip-1',
  userId: 'user-2',
  name: 'Alice',
  isAdmin: false,
  avatar: { url: '', initials: 'A', color: '#ff0000' },
  ...overrides,
})

const createTripSummary = (overrides: Partial<TripSummary> = {}): TripSummary => ({
  id: 'trip-1',
  name: 'Trip to Tokyo',
  destination: 'Tokyo',
  startAt: new Date('2026-05-01T00:00:00.000Z'),
  endAt: new Date('2026-05-10T00:00:00.000Z'),
  finished: false,
  createdBy: 'user-1',
  createdAt: new Date('2026-04-01T00:00:00.000Z'),
  updatedAt: new Date('2026-04-01T00:00:00.000Z'),
  participants: [
    createParticipantSummary(),
    createParticipantSummary({
      userId: 'user-1',
      name: 'Bob',
      avatar: { url: '', initials: 'B', color: '#00ff00' },
    }),
  ],
  ...overrides,
})

describe('participantRemovedHandler', () => {
  it('removes the trip from list and redirects when current user is removed', () => {
    const queryClient = new QueryClient()
    const navigate = vi.fn()
    const toast = { success: vi.fn(), info: vi.fn(), error: vi.fn() }

    queryClient.setQueryData([QueryKeys.GetTripById, 'trip-1'], createTripSummary())
    queryClient.setQueryData([QueryKeys.GetTrips], [createTripSummary(), createTripSummary({ id: 'trip-2' })])

    participantRemovedHandler(
      { tripId: 'trip-1', tripName: 'Trip to Tokyo', removedUserId: 'user-1', removedByUserId: 'user-2' },
      {
        queryClient,
        currentUser: {
          id: 'user-1',
          name: 'Bob',
          language: 'en',
          avatar: { url: '', initials: 'B', color: '#00ff00' },
        },
        t: (value: string) => value,
        toast,
        navigate,
        location: { pathname: '/trips/trip-1' },
        sendToServer: vi.fn(),
      } as unknown as RealTimeHandlerResources,
    )

    expect(queryClient.getQueryData<TripSummary[]>([QueryKeys.GetTrips])).toEqual([createTripSummary({ id: 'trip-2' })])
    expect(queryClient.getQueryData([QueryKeys.GetTripById, 'trip-1'])).toEqual(createTripSummary())
    expect(toast.info).toHaveBeenCalled()
    expect(navigate).toHaveBeenCalledWith({ to: '/trips' })
  })

  it('does not redirect when another participant is removed', () => {
    const queryClient = new QueryClient()
    const navigate = vi.fn()
    const toast = { success: vi.fn(), info: vi.fn(), error: vi.fn() }

    const tripSummary = createTripSummary()
    queryClient.setQueryData([QueryKeys.GetTripById, 'trip-1'], tripSummary)
    queryClient.setQueryData([QueryKeys.GetTrips], [tripSummary, createTripSummary({ id: 'trip-2' })])

    participantRemovedHandler(
      { tripId: 'trip-1', tripName: 'Trip to Tokyo', removedUserId: 'user-2', removedByUserId: 'user-1' },
      {
        queryClient,
        currentUser: {
          id: 'user-1',
          name: 'Bob',
          language: 'en',
          avatar: { url: '', initials: 'B', color: '#00ff00' },
        },
        t: (value: string) => value,
        toast,
        navigate,
        location: { pathname: '/trips/trip-1' },
        sendToServer: vi.fn(),
      } as unknown as RealTimeHandlerResources,
    )

    const trips = queryClient.getQueryData<TripSummary[]>([QueryKeys.GetTrips])
    expect(trips).toHaveLength(2)
    expect(trips?.[0]?.participants).toHaveLength(1)
    expect(trips?.[0]?.participants?.[0]?.userId).toBe('user-1')
    expect(trips?.[1]?.id).toBe('trip-2')
    expect(navigate).not.toHaveBeenCalled()
    expect(toast.info).not.toHaveBeenCalled()
  })

  it('cleans up the individual trip cache when another participant is removed', () => {
    const queryClient = new QueryClient()

    const tripSummary = createTripSummary()
    queryClient.setQueryData([QueryKeys.GetTripById, 'trip-1'], tripSummary)

    participantRemovedHandler(
      { tripId: 'trip-1', tripName: 'Trip to Tokyo', removedUserId: 'user-2', removedByUserId: 'user-1' },
      {
        queryClient,
        currentUser: {
          id: 'user-1',
          name: 'Bob',
          language: 'en',
          avatar: { url: '', initials: 'B', color: '#00ff00' },
        },
        t: (value: string) => value,
        toast: { success: vi.fn(), info: vi.fn(), error: vi.fn() },
        navigate: vi.fn(),
        location: { pathname: '/trips/trip-1' },
        sendToServer: vi.fn(),
      } as unknown as RealTimeHandlerResources,
    )

    const trip = queryClient.getQueryData<TripSummary>([QueryKeys.GetTripById, 'trip-1'])
    expect(trip?.participants).toHaveLength(1)
    expect(trip?.participants?.[0]?.userId).toBe('user-1')
  })

  it('does not crash when trips cache is empty', () => {
    const queryClient = new QueryClient()

    expect(() =>
      participantRemovedHandler(
        { tripId: 'trip-1', tripName: 'Trip to Tokyo', removedUserId: 'user-2', removedByUserId: 'user-1' },
        {
          queryClient,
          currentUser: {
            id: 'user-1',
            name: 'Bob',
            language: 'en',
            avatar: { url: '', initials: 'B', color: '#00ff00' },
          },
          t: (value: string) => value,
          toast: { success: vi.fn(), info: vi.fn(), error: vi.fn() },
          navigate: vi.fn(),
          location: { pathname: '/trips/trip-1' },
          sendToServer: vi.fn(),
        } as unknown as RealTimeHandlerResources,
      ),
    ).not.toThrow()
  })

  it('does not crash when current user removed and trips cache is empty', () => {
    const queryClient = new QueryClient()
    const navigate = vi.fn()
    const toast = { success: vi.fn(), info: vi.fn(), error: vi.fn() }

    expect(() =>
      participantRemovedHandler(
        { tripId: 'trip-1', tripName: 'Trip to Tokyo', removedUserId: 'user-1', removedByUserId: 'user-2' },
        {
          queryClient,
          currentUser: {
            id: 'user-1',
            name: 'Bob',
            language: 'en',
            avatar: { url: '', initials: 'B', color: '#00ff00' },
          },
          t: (value: string) => value,
          toast,
          navigate,
          location: { pathname: '/trips/trip-1' },
          sendToServer: vi.fn(),
        } as unknown as RealTimeHandlerResources,
      ),
    ).not.toThrow()
  })
})

import { QueryClient } from '@tanstack/react-query'
import { describe, expect, it, vi } from 'vitest'
import { QueryKeys } from '@/types/query-keys'
import type { TripSummary } from '@/types/trip-types'
import type { RealTimeHandlerResources } from '..'
import { tripDeletedHandler } from './trip-deleted-handler'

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
  participants: [],
  ...overrides,
})

describe('tripDeletedHandler', () => {
  it('removes the deleted trip from list and clears trip details cache', () => {
    const queryClient = new QueryClient()
    const navigate = vi.fn()

    queryClient.setQueryData([QueryKeys.GetTrips], [createTripSummary(), createTripSummary({ id: 'trip-2' })])
    queryClient.setQueryData([QueryKeys.GetTripById, 'trip-1'], createTripSummary())

    tripDeletedHandler(
      {
        tripId: 'trip-1',
        tripName: 'Trip to Tokyo',
        deletedByUserId: 'user-1',
      },
      {
        queryClient,
        currentUser: { id: 'user-1', name: 'User', language: 'en', avatar: { url: '', initials: 'U', color: '#000' } },
        t: (value: string) => value,
        toast: { success: vi.fn(), info: vi.fn(), error: vi.fn() },
        navigate,
        location: { pathname: '/trips' },
        sendToServer: vi.fn(),
      } as unknown as RealTimeHandlerResources,
    )

    expect(queryClient.getQueryData<TripSummary[]>([QueryKeys.GetTrips])).toEqual([createTripSummary({ id: 'trip-2' })])
    expect(queryClient.getQueryData([QueryKeys.GetTripById, 'trip-1'])).toBeUndefined()
    expect(navigate).not.toHaveBeenCalled()
  })

  it('redirects to /trips when user is on deleted trip route', () => {
    const queryClient = new QueryClient()
    const navigate = vi.fn()

    tripDeletedHandler(
      {
        tripId: 'trip-1',
        tripName: 'Trip to Tokyo',
        deletedByUserId: 'user-1',
      },
      {
        queryClient,
        currentUser: { id: 'user-1', name: 'User', language: 'en', avatar: { url: '', initials: 'U', color: '#000' } },
        t: (value: string) => value,
        toast: { success: vi.fn(), info: vi.fn(), error: vi.fn() },
        navigate,
        location: { pathname: '/trips/trip-1/settings' },
        sendToServer: vi.fn(),
      } as unknown as RealTimeHandlerResources,
    )

    expect(navigate).toHaveBeenCalledWith({ to: '/trips' })
  })
})

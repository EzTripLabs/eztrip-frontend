import { QueryClient } from '@tanstack/react-query'
import { describe, expect, it, vi } from 'vitest'
import { QueryKeys } from '@/types/query-keys'
import type { TripSummary } from '@/types/trip-types'
import type { RealTimeHandlerResources } from '..'
import { tripUpdatedHandler } from './trip-updated-handler'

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

describe('tripUpdatedHandler', () => {
  it('updates the individual trip and trips list caches', () => {
    const queryClient = new QueryClient()
    const oldTripSummary = createTripSummary()
    const updatedTripSummary = createTripSummary({
      name: 'Trip to Kyoto',
      destination: 'Kyoto',
      updatedAt: new Date('2026-04-02T00:00:00.000Z'),
    })

    queryClient.setQueryData([QueryKeys.GetTripById, 'trip-1'], oldTripSummary)
    queryClient.setQueryData([QueryKeys.GetTrips], [oldTripSummary, createTripSummary({ id: 'trip-2' })])

    tripUpdatedHandler({ tripSummary: updatedTripSummary }, {
      queryClient,
      currentUser: { id: 'user-1', name: 'User', language: 'en', avatar: { url: '', initials: 'U', color: '#000' } },
      t: (value: string) => value,
      toast: { success: vi.fn(), info: vi.fn(), error: vi.fn() },
      navigate: vi.fn(),
      location: { pathname: '/trips/trip-1' },
      sendToServer: vi.fn(),
    } as unknown as RealTimeHandlerResources)

    expect(queryClient.getQueryData([QueryKeys.GetTripById, 'trip-1'])).toEqual(updatedTripSummary)
    expect(queryClient.getQueryData<TripSummary[]>([QueryKeys.GetTrips])?.[0]).toEqual(updatedTripSummary)
    expect(queryClient.getQueryData<TripSummary[]>([QueryKeys.GetTrips])?.[1]?.id).toBe('trip-2')
  })
})

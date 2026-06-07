import { QueryClient } from '@tanstack/react-query'
import { describe, expect, it, vi } from 'vitest'
import type { PackingList } from '@/types/packing.types'
import { QueryKeys } from '@/types/query-keys'
import type { RealTimeHandlerResources } from '..'
import { packingListUpdatedHandler } from './packing-list-updated-handler'

const createPackingList = (overrides: Partial<PackingList> = {}): PackingList => ({
  id: 'packing-list-1',
  version: 1,
  categories: [
    {
      id: 'category-1',
      name: 'Documents',
      templateKey: 'docs',
      sortOrder: 1,
      items: [{ id: 'item-1', title: 'Passport', checked: false, sortOrder: 1 }],
    },
  ],
  ...overrides,
})

const mockResources = (queryClient: QueryClient, currentUserId = 'user-1') =>
  ({
    queryClient,
    currentUser: {
      id: currentUserId,
      name: 'User',
      language: 'en',
      avatar: { url: '', initials: 'U', color: '#000' },
    },
    t: (value: string) => value,
    toast: { success: vi.fn(), info: vi.fn(), error: vi.fn() },
    navigate: vi.fn(),
    location: { pathname: '/trips/trip-1/packing-list' },
    sendToServer: vi.fn(),
  }) as unknown as RealTimeHandlerResources

describe('packingListUpdatedHandler', () => {
  it('updates the packing list cache for the current user', () => {
    const queryClient = new QueryClient()
    const oldPackingList = createPackingList()
    const updatedPackingList = createPackingList({
      version: 2,
      categories: [
        {
          id: 'category-1',
          name: 'Documents',
          templateKey: 'docs',
          sortOrder: 1,
          items: [{ id: 'item-1', title: 'Passport', checked: true, sortOrder: 1 }],
        },
      ],
    })

    queryClient.setQueryData([QueryKeys.GetPackingList, 'trip-1'], oldPackingList)

    packingListUpdatedHandler(
      { tripId: 'trip-1', userId: 'user-1', packingList: updatedPackingList },
      mockResources(queryClient),
    )

    expect(queryClient.getQueryData([QueryKeys.GetPackingList, 'trip-1'])).toEqual(updatedPackingList)
  })

  it('ignores packing list updates from another user', () => {
    const queryClient = new QueryClient()
    const oldPackingList = createPackingList()
    const updatedPackingList = createPackingList({ version: 2 })

    queryClient.setQueryData([QueryKeys.GetPackingList, 'trip-1'], oldPackingList)

    packingListUpdatedHandler(
      { tripId: 'trip-1', userId: 'user-2', packingList: updatedPackingList },
      mockResources(queryClient),
    )

    expect(queryClient.getQueryData([QueryKeys.GetPackingList, 'trip-1'])).toEqual(oldPackingList)
  })
})

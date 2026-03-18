import { act, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type {
  GetPackingListService,
  PatchPackingListService,
  PatchPackingListServiceResponse,
} from '@/services/packing-lists'
import type { GetTripByIdService } from '@/services/trips'
import type { PackingList } from '@/types/packing.types'
import type { TripSummary } from '@/types/trip-types'
import { renderWithProviders } from '@/utils/tests/render-with-providers'
import { usePackingViewModel } from './page-model'
import { PackingListPageView } from './page-view'

const tripId = '018f4e12-9b9f-7b5a-bf9f-2e4e1c8f7a01'

const tripSummaryMock: TripSummary = {
  id: tripId,
  name: 'Summer in Rome',
  destination: 'Rome, Italy',
  startAt: new Date('2030-06-10T12:00:00.000Z'),
  endAt: new Date('2030-06-15T12:00:00.000Z'),
  finished: false,
  createdBy: 'user-1',
  createdAt: new Date('2030-01-01T12:00:00.000Z'),
  updatedAt: new Date('2030-01-01T12:00:00.000Z'),
  participants: [],
}

const createPackingListMock = (): PackingList => ({
  id: 'packing-list-1',
  version: 1,
  categories: [
    {
      id: 'category-docs',
      name: 'Documents',
      templateKey: 'docs',
      sortOrder: 1,
      items: [
        { id: 'item-passport', title: 'Passport', checked: false, sortOrder: 1 },
        { id: 'item-tickets', title: 'Tickets', checked: true, sortOrder: 2 },
      ],
    },
  ],
})

const createEmptyPackingListMock = (): PackingList => ({
  id: 'packing-list-empty',
  version: 1,
  categories: [],
})

const createDeferred = <T,>() => {
  let resolve!: (value: T) => void
  const promise = new Promise<T>(resolvedValue => {
    resolve = resolvedValue
  })

  return { promise, resolve }
}

describe('<PackingListPage />', () => {
  const getTripByIdServiceMock = vi.fn<GetTripByIdService>()
  const getPackingListServiceMock = vi.fn<GetPackingListService>()
  const patchPackingListServiceMock = vi.fn<PatchPackingListService>()

  beforeEach(() => {
    vi.useRealTimers()

    getTripByIdServiceMock.mockClear()
    getTripByIdServiceMock.mockImplementation(async () => tripSummaryMock)

    getPackingListServiceMock.mockClear()
    getPackingListServiceMock.mockImplementation(async () => createPackingListMock())

    patchPackingListServiceMock.mockClear()
    patchPackingListServiceMock.mockImplementation(
      async (): Promise<PatchPackingListServiceResponse> => ({
        appliedVersion: 2,
        conflictHint: false,
      }),
    )
  })

  const ComponentToRender = () => {
    const props = usePackingViewModel({
      getTripByIdService: getTripByIdServiceMock,
      getPackingListService: getPackingListServiceMock,
      patchPackingListService: patchPackingListServiceMock,
    })

    return <PackingListPageView {...props} />
  }

  const setup = async (initialLocation = `/trips/${tripId}/packing-list`) =>
    renderWithProviders(<ComponentToRender />, {
      initialLocation,
      mockRouteTree: {
        id: 'private',
        children: [
          {
            path: '/trips',
            children: [
              {
                path: '/$tripId/packing-list',
                renderChildren: true,
              },
              {
                path: '/$tripId/not-found',
                component: () => <div>Trip not found</div>,
              },
            ],
          },
        ],
      },
    })

  const expectLatestPatchCallToMatch = (expectedPayload: unknown) => {
    expect(patchPackingListServiceMock).toHaveBeenCalled()

    const latestCall = patchPackingListServiceMock.mock.calls.at(-1)

    expect(latestCall?.[0]).toEqual(expectedPayload)
  }

  const waitForDocumentsCategory = async () => {
    await screen.findByTestId('packing-category-title-docs')
  }

  it('should render loading state before showing packing data', async () => {
    const tripDeferred = createDeferred<TripSummary>()
    const packingListDeferred = createDeferred<PackingList>()

    getTripByIdServiceMock.mockImplementationOnce(async () => tripDeferred.promise)
    getPackingListServiceMock.mockImplementationOnce(async () => packingListDeferred.promise)

    await setup()

    expect(screen.getByRole('heading', { name: 'Packing list' })).toBeInTheDocument()
    expect(screen.queryByTestId('packing-trip-name')).not.toBeInTheDocument()

    await act(async () => {
      tripDeferred.resolve(tripSummaryMock)
      packingListDeferred.resolve(createPackingListMock())
    })

    expect(await screen.findByText(tripSummaryMock.name)).toBeInTheDocument()
  })

  it('should display the empty state and open the category drawer', async () => {
    getPackingListServiceMock.mockImplementationOnce(async () => createEmptyPackingListMock())

    await setup()

    expect(await screen.findByTestId('packing-empty-state')).toBeInTheDocument()

    await userEvent.click(screen.getByTestId('packing-create-first-category-button'))

    expect(screen.getByTestId('packing-category-drawer')).toBeInTheDocument()
  })

  it('should apply starter template from empty state and send template.apply patch', async () => {
    getPackingListServiceMock.mockImplementationOnce(async () => createEmptyPackingListMock())

    await setup()

    await userEvent.click(await screen.findByTestId('packing-apply-template-button'))

    expect(await screen.findByTestId('packing-category-title-docs')).toBeInTheDocument()
    expect(screen.getByText('Clothing')).toBeInTheDocument()

    await waitFor(() => {
      expect(patchPackingListServiceMock).toHaveBeenCalledOnce()
    })

    expectLatestPatchCallToMatch({
      tripId,
      baseVersion: 1,
      operations: [
        {
          type: 'template.apply',
          categories: expect.arrayContaining([
            expect.objectContaining({
              id: expect.any(String),
              name: 'Documents',
              templateKey: 'docs',
              items: expect.arrayContaining([
                expect.objectContaining({
                  id: expect.any(String),
                  title: 'Passport',
                  checked: false,
                }),
              ]),
            }),
          ]),
        },
      ],
    })
  })

  it('should create a custom category, close the drawer and send category.create patch', async () => {
    getPackingListServiceMock.mockImplementationOnce(async () => createEmptyPackingListMock())

    await setup()

    await userEvent.click(await screen.findByTestId('packing-create-first-category-button'))

    const drawer = await screen.findByTestId('packing-category-drawer')

    await userEvent.type(within(drawer).getByTestId('packing-custom-category-input'), 'Essentials')
    await userEvent.click(within(drawer).getByTestId('packing-create-custom-category-button'))

    expect(await screen.findByText('Essentials')).toBeInTheDocument()

    await waitFor(() => {
      expect(screen.queryByTestId('packing-category-drawer')).not.toBeInTheDocument()
    })

    await waitFor(() => {
      expect(patchPackingListServiceMock).toHaveBeenCalledOnce()
    })

    expectLatestPatchCallToMatch({
      tripId,
      baseVersion: 1,
      operations: [
        {
          type: 'category.create',
          category: {
            id: expect.any(String),
            name: 'Essentials',
            sortOrder: 1,
          },
        },
      ],
    })
  })

  it('should not create a custom category when the name is blank', async () => {
    getPackingListServiceMock.mockImplementationOnce(async () => createEmptyPackingListMock())

    await setup()

    await userEvent.click(await screen.findByTestId('packing-create-first-category-button'))

    const drawer = await screen.findByTestId('packing-category-drawer')

    await userEvent.type(within(drawer).getByTestId('packing-custom-category-input'), '   ')
    await userEvent.click(within(drawer).getByTestId('packing-create-custom-category-button'))

    expect(screen.queryByText('Essentials')).not.toBeInTheDocument()
    expect(patchPackingListServiceMock).not.toHaveBeenCalled()
    expect(screen.getByTestId('packing-category-drawer')).toBeInTheDocument()
  })

  it('should render existing categories and progress correctly', async () => {
    await setup()

    expect(await screen.findByTestId('packing-trip-name')).toHaveTextContent(tripSummaryMock.name)
    expect(screen.getByTestId('packing-category-title-docs')).toHaveTextContent('Documents')
    expect(screen.getByTestId('packing-items-progress')).toHaveTextContent('1/2 items packed')
    expect(screen.getByTestId('packing-category-progress-docs')).toHaveTextContent('1/2')
    expect(screen.getByTestId('packing-item-input-item-passport')).toHaveValue('Passport')
    expect(screen.getByTestId('packing-item-input-item-tickets')).toHaveValue('Tickets')
  })

  it('should toggle an item and send item.upsert patch', async () => {
    await setup()
    await waitForDocumentsCategory()

    const checkbox = await screen.findByTestId('packing-item-checkbox-item-passport')

    await userEvent.click(checkbox)

    await waitFor(() => {
      expect(patchPackingListServiceMock).toHaveBeenCalledOnce()
    })

    expect(checkbox).toHaveAttribute('aria-checked', 'true')
    expect(screen.getByTestId('packing-items-progress')).toHaveTextContent('2/2 items packed')
    expectLatestPatchCallToMatch({
      tripId,
      baseVersion: 1,
      operations: [
        {
          type: 'item.upsert',
          categoryId: 'category-docs',
          item: {
            id: 'item-passport',
            title: 'Passport',
            checked: true,
            sortOrder: 1,
          },
        },
      ],
    })
  })

  it('should update an existing item title on blur and send item.upsert patch', async () => {
    await setup()

    const passportInput = (await screen.findByTestId('packing-item-input-item-passport')) as HTMLTextAreaElement

    await userEvent.clear(passportInput)
    await userEvent.type(passportInput, 'Travel passport')
    await userEvent.tab()

    expect(await screen.findByTestId('packing-item-input-item-passport')).toHaveValue('Travel passport')

    await waitFor(() => {
      expect(patchPackingListServiceMock).toHaveBeenCalledOnce()
    })

    expectLatestPatchCallToMatch({
      tripId,
      baseVersion: 1,
      operations: [
        {
          type: 'item.upsert',
          categoryId: 'category-docs',
          item: {
            id: 'item-passport',
            title: 'Travel passport',
            checked: false,
            sortOrder: 1,
          },
        },
      ],
    })
  })

  it('should create a new item from the trailing empty field and keep another empty field available', async () => {
    await setup()
    await waitForDocumentsCategory()

    const categorySection = await screen.findByTestId('packing-category-docs')
    const itemInputsBefore = within(categorySection).getAllByRole('textbox') as HTMLTextAreaElement[]
    const emptyInput = itemInputsBefore.find(input => input.value === '')

    if (!emptyInput) {
      throw new Error('Could not find trailing empty item input')
    }

    await userEvent.type(emptyInput, 'Phone charger')
    await userEvent.tab()

    expect(await screen.findByDisplayValue('Phone charger')).toBeInTheDocument()

    const itemInputsAfter = within(await screen.findByTestId('packing-category-docs')).getAllByRole(
      'textbox',
    ) as HTMLTextAreaElement[]
    expect(itemInputsAfter.some(input => input.value === '')).toBe(true)

    await waitFor(() => {
      expect(patchPackingListServiceMock).toHaveBeenCalledOnce()
    })

    expectLatestPatchCallToMatch({
      tripId,
      baseVersion: 1,
      operations: [
        {
          type: 'item.upsert',
          categoryId: 'category-docs',
          item: {
            id: expect.any(String),
            title: 'Phone charger',
            checked: false,
            sortOrder: 3,
          },
        },
      ],
    })
  })

  it('should remove an empty item with backspace and send item.delete patch', async () => {
    await setup()
    await waitForDocumentsCategory()

    const categorySection = await screen.findByTestId('packing-category-docs')
    const itemInputs = within(categorySection).getAllByRole('textbox') as HTMLTextAreaElement[]
    const emptyInput = itemInputs.find(input => input.value === '')

    if (!emptyInput) {
      throw new Error('Could not find empty item input')
    }

    await userEvent.click(emptyInput)
    await userEvent.keyboard('{Backspace}')

    await waitFor(() => {
      expect(patchPackingListServiceMock).toHaveBeenCalledOnce()
    })

    expectLatestPatchCallToMatch({
      tripId,
      baseVersion: 1,
      operations: [
        {
          type: 'item.delete',
          categoryId: 'category-docs',
          itemId: expect.any(String),
        },
      ],
    })
  })

  it('should remove a category and send category.delete patch', async () => {
    await setup()

    await userEvent.click(await screen.findByTestId('packing-remove-category-docs'))

    await waitFor(() => {
      expect(screen.queryByTestId('packing-category-title-docs')).not.toBeInTheDocument()
    })

    await waitFor(() => {
      expect(patchPackingListServiceMock).toHaveBeenCalledOnce()
    })

    expectLatestPatchCallToMatch({
      tripId,
      baseVersion: 1,
      operations: [
        {
          type: 'category.delete',
          categoryId: 'category-docs',
        },
      ],
    })
  })

  it('should hide predefined categories already added in the drawer', async () => {
    await setup()

    await userEvent.click(await screen.findByTestId('packing-add-category-button'))

    const drawer = await screen.findByTestId('packing-category-drawer')

    expect(within(drawer).queryByTestId('packing-template-option-docs')).not.toBeInTheDocument()
    expect(within(drawer).getByTestId('packing-template-option-clothing')).toBeInTheDocument()
    expect(within(drawer).getByTestId('packing-template-option-others')).toBeInTheDocument()
  })

  it('should redirect to trip not found page when trip summary is missing', async () => {
    getTripByIdServiceMock.mockImplementationOnce(async () => undefined as never)

    await setup()

    await waitFor(() => {
      expect(screen.getByTestId('location-path')).toHaveTextContent(`/trips/${tripId}/not-found`)
    })
  })
})

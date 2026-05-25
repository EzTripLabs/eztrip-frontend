import { act, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { LogoutService } from '@/services/auth'
import type { GenerateEventsService, GetEventsService } from '@/services/event'
import type { GetExpensesService } from '@/services/expenses'
import type { GetPackingListService } from '@/services/packing-lists'
import type { GetTripByIdService } from '@/services/trips'
import type { ChangeLanguageService } from '@/services/users'
import type { EventSummary } from '@/types/event-types'
import type { ExpenseSummary } from '@/types/expense-types'
import type { PackingList } from '@/types/packing.types'
import type { PermissionKey } from '@/types/permissions-types'
import type { TripSummary } from '@/types/trip-types'
import type { UserSummary } from '@/types/user-types'
import { renderWithProviders } from '@/utils/tests/render-with-providers'
import { useTripPageModel } from './page-model'
import { TripPageView } from './page-view'

const permissionsState = {
  isAdmin: false,
  permissions: new Set<PermissionKey>(['Events.Add', 'Expenses.Add']),
}

vi.mock('@/components/notifications-drawer', () => ({
  NotificationsDrawer: () => <div data-testid="notifications-drawer" />,
}))

vi.mock('@/components/user-settings-sheet', () => ({
  UserSettingsSheet: () => <div data-testid="user-settings-sheet" />,
}))

vi.mock('sonner', () => ({
  toast: {
    success: vi.fn(),
  },
}))

vi.mock('@/hooks/helpers/use-permissions', () => ({
  usePermissions: () => ({
    isAdmin: permissionsState.isAdmin,
    permissions: permissionsState.permissions,
    hasPermission: (permission: PermissionKey) =>
      permissionsState.isAdmin || permissionsState.permissions.has(permission),
    hasAnyPermission: (targetPermissions: PermissionKey[]) =>
      permissionsState.isAdmin || targetPermissions.some(permission => permissionsState.permissions.has(permission)),
    hasAllPermission: (targetPermissions: PermissionKey[]) =>
      permissionsState.isAdmin || targetPermissions.every(permission => permissionsState.permissions.has(permission)),
    canManageExpense: () => permissionsState.isAdmin,
    canManageEvent: () => permissionsState.isAdmin,
  }),
}))

const tripId = 'trip-123'
const DAY_IN_MS = 1000 * 60 * 60 * 24
const HOUR_IN_MS = 1000 * 60 * 60

const userSummaryMock: UserSummary = {
  id: 'user-1',
  name: 'Enzo',
  avatar: { url: '', initials: 'E', color: '#111827', updatedAt: '2026-05-14T00:00:00Z' },
  language: 'en',
}

const createTripSummary = (overrides: Partial<TripSummary> = {}): TripSummary => ({
  id: tripId,
  name: 'Summer in Rome',
  destination: 'Rome, Italy',
  startAt: new Date(Date.now() + DAY_IN_MS * 3 + HOUR_IN_MS),
  endAt: new Date(Date.now() + DAY_IN_MS * 9 + HOUR_IN_MS),
  finished: false,
  createdBy: 'user-1',
  createdAt: new Date(Date.now() - DAY_IN_MS * 20),
  updatedAt: new Date(Date.now() - DAY_IN_MS * 20),
  participants: [
    { tripId, userId: 'user-1', name: 'Enzo', isAdmin: true, avatar: { url: '', initials: 'E', color: '#111827' } },
    { tripId, userId: 'user-2', name: 'Ana', isAdmin: false, avatar: { url: '', initials: 'A', color: '#1d4ed8' } },
  ],
  ...overrides,
})

const createEvent = (overrides: Partial<EventSummary> = {}): EventSummary => ({
  id: 'event-1',
  name: 'Dinner in Trastevere',
  description: 'Italian dinner',
  address: 'Trastevere',
  startAt: new Date(Date.now() + DAY_IN_MS + HOUR_IN_MS * 5).toISOString(),
  endAt: new Date(Date.now() + DAY_IN_MS + HOUR_IN_MS * 7).toISOString(),
  metadata: {},
  createdBy: 'user-1',
  participantsIds: ['user-1'],
  ...overrides,
})

const createExpense = (overrides: Partial<ExpenseSummary> = {}): ExpenseSummary => ({
  id: 'expense-1',
  tripId,
  title: 'Dinner',
  description: 'Pasta and drinks',
  category: 'Food',
  totalAmount: 120,
  currency: 'BRL',
  paidByUserId: 'user-1',
  createdAt: new Date(Date.now() - HOUR_IN_MS * 2).toISOString(),
  updatedAt: new Date(Date.now() - HOUR_IN_MS * 2).toISOString(),
  assignments: [],
  participantsCount: 2,
  totalOwed: 120,
  isPrivate: false,
  ...overrides,
})

const createPackingList = (items: Array<{ id: string; title: string; checked: boolean }> = []): PackingList => ({
  id: 'packing-list-1',
  version: 1,
  categories:
    items.length > 0
      ? [
          {
            id: 'category-1',
            name: 'Essentials',
            sortOrder: 1,
            items: items.map((item, index) => ({
              ...item,
              sortOrder: index + 1,
            })),
          },
        ]
      : [],
})

const createDeferred = <T,>() => {
  let resolve!: (value: T) => void
  const promise = new Promise<T>(resolvedValue => {
    resolve = resolvedValue
  })

  return { promise, resolve }
}

describe('<TripPage />', () => {
  const getTripByIdServiceMock = vi.fn<GetTripByIdService>()
  const getExpensesServiceMock = vi.fn<GetExpensesService>()
  const getEventsServiceMock = vi.fn<GetEventsService>()
  const getPackingListServiceMock = vi.fn<GetPackingListService>()
  const generateEventsServiceMock = vi.fn<GenerateEventsService>()
  const changeLanguageServiceMock = vi.fn<ChangeLanguageService>()
  const logoutServiceMock = vi.fn<LogoutService>()
  const changeLanguageStateMock = vi.fn()
  const clearAuthStateMock = vi.fn()

  beforeEach(() => {
    vi.useRealTimers()

    permissionsState.isAdmin = false
    permissionsState.permissions = new Set<PermissionKey>(['Events.Add', 'Expenses.Add'])

    getTripByIdServiceMock.mockReset()
    getExpensesServiceMock.mockReset()
    getEventsServiceMock.mockReset()
    getPackingListServiceMock.mockReset()
    generateEventsServiceMock.mockReset()
    changeLanguageServiceMock.mockReset()
    logoutServiceMock.mockReset()
    changeLanguageStateMock.mockReset()
    clearAuthStateMock.mockReset()

    getTripByIdServiceMock.mockImplementation(async () => createTripSummary())
    getExpensesServiceMock.mockImplementation(async () => [])
    getEventsServiceMock.mockImplementation(async () => [])
    getPackingListServiceMock.mockImplementation(async () => createPackingList())
    generateEventsServiceMock.mockImplementation(async () => undefined)
    changeLanguageServiceMock.mockImplementation(async () => undefined)
    logoutServiceMock.mockImplementation(async () => undefined)
  })

  const setupUser = () => userEvent.setup()

  const ComponentToRender = () => {
    const props = useTripPageModel({
      userSummary: userSummaryMock,
      getTripByIdService: getTripByIdServiceMock,
      getExpensesService: getExpensesServiceMock,
      getEventsService: getEventsServiceMock,
      getPackingListService: getPackingListServiceMock,
      generateEventsService: generateEventsServiceMock,
      changeLanguageService: changeLanguageServiceMock,
      changeLanguageState: changeLanguageStateMock,
      logoutService: logoutServiceMock,
      clearAuthState: clearAuthStateMock,
    })

    return <TripPageView {...props} />
  }

  const setup = async () =>
    renderWithProviders(<ComponentToRender />, {
      initialLocation: `/trips/${tripId}`,
      mockRouteTree: {
        id: 'private',
        children: [
          {
            path: '/trips',
            children: [
              { path: '/$tripId', renderChildren: true },
              { path: '/$tripId/not-found', component: () => <div>Trip not found</div> },
              { path: '/$tripId/events', component: () => <div>Events route</div> },
              { path: '/$tripId/expenses', component: () => <div>Expenses route</div> },
              { path: '/$tripId/expenses/add', component: () => <div>Add expense route</div> },
              { path: '/$tripId/packing-list', component: () => <div>Packing route</div> },
              { path: '/$tripId/participants', component: () => <div>Participants route</div> },
              { path: '/$tripId/settings', component: () => <div>Settings route</div> },
            ],
          },
        ],
      },
    })

  it('should render loading state before showing trip data', async () => {
    const tripDeferred = createDeferred<TripSummary>()
    const expensesDeferred = createDeferred<ExpenseSummary[]>()
    const eventsDeferred = createDeferred<EventSummary[]>()
    const packingDeferred = createDeferred<PackingList>()

    getTripByIdServiceMock.mockImplementationOnce(async () => tripDeferred.promise)
    getExpensesServiceMock.mockImplementationOnce(async () => expensesDeferred.promise)
    getEventsServiceMock.mockImplementationOnce(async () => eventsDeferred.promise)
    getPackingListServiceMock.mockImplementationOnce(async () => packingDeferred.promise)

    await setup()

    expect(screen.queryByTestId('trip-overview-card')).not.toBeInTheDocument()
    expect(screen.getByTestId('location-path')).toBeInTheDocument()

    await act(async () => {
      tripDeferred.resolve(createTripSummary())
      expensesDeferred.resolve([])
      eventsDeferred.resolve([])
      packingDeferred.resolve(createPackingList())
    })

    expect(await screen.findByTestId('trip-overview-card')).toBeInTheDocument()
  })

  describe('dynamic feed', () => {
    it('should show settings shortcut when user has Trip.Edit permission', async () => {
      permissionsState.permissions = new Set<PermissionKey>(['Trip.Edit'])

      await setup()

      expect(await screen.findByTestId('trip-nav-shortcut-settings')).toBeInTheDocument()
    })

    it('should hide settings shortcut when user has no admin and no Trip.Edit permission', async () => {
      permissionsState.permissions = new Set<PermissionKey>(['Events.Add'])

      await setup()

      expect(await screen.findByTestId('trip-nav-shortcuts')).toBeInTheDocument()
      expect(screen.queryByTestId('trip-nav-shortcut-settings')).not.toBeInTheDocument()
    })

    it('should render empty feed states when the trip is near and the user can act', async () => {
      await setup()

      expect(await screen.findByTestId('trip-feed-hero')).toHaveAttribute('data-hero-variant', 'packing-empty')
      expect(screen.getByTestId('trip-meta-participants')).toHaveTextContent('2 Participants')
      expect(screen.getByTestId('trip-meta-remaining-time')).toHaveTextContent('left')

      const eventCard = screen.getByTestId('trip-feed-card-event')
      expect(eventCard).toHaveAttribute('data-state', 'empty')
      expect(within(eventCard).getByTestId('trip-feed-card-event-primary-action')).toHaveTextContent('Add event')
      expect(within(eventCard).getByTestId('trip-feed-card-event-secondary-action')).toHaveTextContent(
        'Generate with AI',
      )

      const expenseCard = screen.getByTestId('trip-feed-card-expense')
      expect(expenseCard).toHaveAttribute('data-state', 'empty')
      expect(within(expenseCard).getByTestId('trip-feed-card-expense-primary-action')).toHaveTextContent('Add expense')

      expect(screen.queryByTestId('trip-feed-card-packing')).not.toBeInTheDocument()
    })

    it('should render the upcoming event, latest expense and packing progress states', async () => {
      getEventsServiceMock.mockImplementationOnce(async () => [createEvent()])
      getExpensesServiceMock.mockImplementationOnce(async () => [createExpense()])
      getPackingListServiceMock.mockImplementationOnce(async () =>
        createPackingList([
          { id: 'item-1', title: 'Passport', checked: true },
          { id: 'item-2', title: 'Charger', checked: false },
        ]),
      )

      await setup()

      expect(await screen.findByTestId('trip-feed-hero')).toHaveAttribute('data-hero-variant', 'event-upcoming')
      expect(screen.getByTestId('trip-feed-hero-title')).toHaveTextContent('Next event: Dinner in Trastevere')

      expect(screen.queryByTestId('trip-feed-card-event')).not.toBeInTheDocument()
      expect(screen.getByTestId('trip-feed-card-expense')).toHaveAttribute('data-state', 'latest')
      expect(screen.getByTestId('trip-feed-card-packing')).toHaveAttribute('data-state', 'progress')
      expect(screen.getByTestId('trip-feed-card-packing-meta')).toHaveTextContent('1 items left')
    })

    it('should render the latest event state after the trip is over', async () => {
      getTripByIdServiceMock.mockImplementationOnce(async () =>
        createTripSummary({
          startAt: new Date(Date.now() - DAY_IN_MS * 10),
          endAt: new Date(Date.now() - DAY_IN_MS * 5),
        }),
      )
      getEventsServiceMock.mockImplementationOnce(async () => [
        createEvent({
          name: 'Sunset walk',
          startAt: new Date(Date.now() - DAY_IN_MS * 6).toISOString(),
          endAt: new Date(Date.now() - DAY_IN_MS * 6 + HOUR_IN_MS * 2).toISOString(),
        }),
      ])

      await setup()

      expect(await screen.findByTestId('trip-feed-hero')).toHaveAttribute('data-hero-variant', 'event-latest')
      expect(screen.queryByTestId('trip-feed-card-event')).not.toBeInTheDocument()
      expect(screen.getByTestId('trip-feed-hero-title')).toHaveTextContent('Latest event: Sunset walk')
    })

    it('should hide the default expense card when the hero is showing the latest expense', async () => {
      getTripByIdServiceMock.mockImplementationOnce(async () =>
        createTripSummary({
          startAt: new Date(Date.now() + DAY_IN_MS * 60),
          endAt: new Date(Date.now() + DAY_IN_MS * 70),
        }),
      )
      getExpensesServiceMock.mockImplementationOnce(async () => [createExpense({ title: 'Museum tickets' })])

      await setup()

      expect(await screen.findByTestId('trip-feed-hero')).toHaveAttribute('data-hero-variant', 'expense-latest')
      expect(screen.getByTestId('trip-feed-hero-title')).toHaveTextContent('Latest expense: Museum tickets')
      expect(screen.queryByTestId('trip-feed-card-expense')).not.toBeInTheDocument()
    })

    it('should hide add and generate CTAs when the user lacks event and expense permissions', async () => {
      const user = setupUser()
      permissionsState.permissions = new Set<PermissionKey>()
      getTripByIdServiceMock.mockImplementationOnce(async () =>
        createTripSummary({
          startAt: new Date(Date.now() + DAY_IN_MS * 60),
          endAt: new Date(Date.now() + DAY_IN_MS * 70),
        }),
      )

      await setup()

      expect(await screen.findByTestId('trip-feed-hero')).toHaveAttribute('data-hero-variant', 'expense-empty')
      expect(screen.getByTestId('trip-feed-hero-primary-action')).toHaveTextContent('Open expenses')
      expect(screen.queryByTestId('trip-feed-hero-secondary-action')).not.toBeInTheDocument()
      expect(screen.queryByTestId('trip-feed-card-expense')).not.toBeInTheDocument()

      const eventCard = screen.getByTestId('trip-feed-card-event')
      expect(within(eventCard).getByTestId('trip-feed-card-event-primary-action')).toHaveTextContent('Open events')
      expect(within(eventCard).queryByTestId('trip-feed-card-event-secondary-action')).not.toBeInTheDocument()

      await user.click(within(eventCard).getByTestId('trip-feed-card-event-primary-action'))
      expect(await screen.findByText('Events route')).toBeInTheDocument()
    })

    it('should render the packing progress hero when the trip is over and the checklist is incomplete', async () => {
      getTripByIdServiceMock.mockImplementationOnce(async () =>
        createTripSummary({
          startAt: new Date(Date.now() - DAY_IN_MS * 10),
          endAt: new Date(Date.now() - DAY_IN_MS * 5),
        }),
      )
      getPackingListServiceMock.mockImplementationOnce(async () =>
        createPackingList([
          { id: 'item-1', title: 'Passport', checked: true },
          { id: 'item-2', title: 'Jacket', checked: false },
          { id: 'item-3', title: 'Medicine', checked: false },
        ]),
      )

      await setup()

      expect(await screen.findByTestId('trip-feed-hero')).toHaveAttribute('data-hero-variant', 'packing-progress')
      expect(screen.getByTestId('trip-feed-hero-title')).toHaveTextContent('Packing progress')
      expect(screen.queryByTestId('trip-feed-card-packing')).not.toBeInTheDocument()
    })

    it('should render the packing complete state when all items are checked', async () => {
      getTripByIdServiceMock.mockImplementationOnce(async () =>
        createTripSummary({
          startAt: new Date(Date.now() - DAY_IN_MS * 10),
          endAt: new Date(Date.now() - DAY_IN_MS * 5),
        }),
      )
      getPackingListServiceMock.mockImplementationOnce(async () =>
        createPackingList([
          { id: 'item-1', title: 'Passport', checked: true },
          { id: 'item-2', title: 'Jacket', checked: true },
        ]),
      )

      await setup()

      expect(await screen.findByTestId('trip-feed-hero')).toHaveAttribute('data-hero-variant', 'packing-complete')
      expect(screen.queryByTestId('trip-feed-card-packing')).not.toBeInTheDocument()
    })

    it('should call generate events from the empty event card CTA', async () => {
      const user = setupUser()
      await setup()

      await user.click(await screen.findByTestId('trip-feed-card-event-secondary-action'))

      await waitFor(() => {
        expect(generateEventsServiceMock).toHaveBeenCalledOnce()
      })
    })
  })
})

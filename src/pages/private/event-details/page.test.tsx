import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type {
  AddEventParticipantsService,
  DeleteEventService,
  GetEventByIdService,
  RemoveEventParticipantService,
} from '@/services/event'
import type { GetExpensesService } from '@/services/expenses'
import type { GetTripByIdService } from '@/services/trips'
import type { EventSummary } from '@/types/event-types'
import type { ExpenseSummary } from '@/types/expense-types'
import type { PermissionKey } from '@/types/permissions-types'
import type { TripSummary } from '@/types/trip-types'
import { renderWithProviders } from '@/utils/tests/render-with-providers'
import { useEventDetailPageModel } from './page-model'
import { EventDetailPageView } from './page-view'

const permissionsState = {
  isAdmin: false,
  permissions: new Set<PermissionKey>(),
}

vi.mock('@/hooks/helpers/use-permissions', () => ({
  usePermissions: () => ({
    isAdmin: permissionsState.isAdmin,
    permissions: permissionsState.permissions,
    hasPermission: () => permissionsState.isAdmin,
    hasAnyPermission: () => permissionsState.isAdmin,
    hasAllPermission: () => permissionsState.isAdmin,
    canManageExpense: () => permissionsState.isAdmin,
    canManageEvent: () => permissionsState.isAdmin,
  }),
}))

vi.mock('@/stores/auth-store', () => ({
  useAuthStore: (selector: (s: object) => void) => selector({ userSummary: { id: 'user-1' } }),
}))

vi.mock('sonner', () => ({
  toast: { success: vi.fn() },
}))

describe('<EventDetailPage />', () => {
  const getTripByIdServiceMock = vi.fn<GetTripByIdService>()
  const getEventByIdServiceMock = vi.fn<GetEventByIdService>()
  const getExpensesServiceMock = vi.fn<GetExpensesService>()
  const deleteEventServiceMock = vi.fn<DeleteEventService>()
  const addEventParticipantsServiceMock = vi.fn<AddEventParticipantsService>()
  const removeEventParticipantServiceMock = vi.fn<RemoveEventParticipantService>()

  const tripId = 'trip-123'
  const eventId = 'event-1'
  const userId = 'user-1'

  const tripSummaryMock = (overrides: Partial<TripSummary> = {}): TripSummary => ({
    id: tripId,
    name: 'Summer Trip',
    destination: 'Beach',
    startAt: new Date('2026-07-01'),
    endAt: new Date('2026-07-10'),
    finished: false,
    createdBy: userId,
    createdAt: new Date(),
    updatedAt: new Date(),
    participants: [
      { tripId, userId, name: 'Current User', isAdmin: true, avatar: { url: '', initials: 'CU', color: '#111' } },
      { tripId, userId: 'user-2', name: 'Alice', isAdmin: false, avatar: { url: '', initials: 'A', color: '#222' } },
    ],
    ...overrides,
  })

  const eventMock = (overrides: Partial<EventSummary> = {}): EventSummary => ({
    id: eventId,
    name: 'Museum Visit',
    description: 'Art museum tour',
    address: '123 Main St',
    startAt: new Date(Date.now() + 86400000).toISOString(),
    endAt: new Date(Date.now() + 90000000).toISOString(),
    metadata: { activityType: 'museum', avgCost: 'low' },
    createdBy: userId,
    participantsIds: [userId, 'user-2'],
    expensesIds: ['exp-1'],
    ...overrides,
  })

  const expenseMock = (overrides: Partial<ExpenseSummary> = {}): ExpenseSummary => ({
    id: 'exp-1',
    tripId,
    title: 'Museum Tickets',
    description: 'Entry fee',
    category: 'Entertainment',
    totalAmount: 100,
    currency: 'BRL',
    paidByUserId: userId,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    assignments: [{ userId, owedAmount: 100 }],
    participantsCount: 1,
    totalOwed: 100,
    isPrivate: false,
    ...overrides,
  })

  beforeEach(() => {
    vi.clearAllMocks()
    permissionsState.isAdmin = false
    permissionsState.permissions = new Set<PermissionKey>()

    getTripByIdServiceMock.mockReset()
    getEventByIdServiceMock.mockReset()
    getExpensesServiceMock.mockReset()
    deleteEventServiceMock.mockReset()
    addEventParticipantsServiceMock.mockReset()
    removeEventParticipantServiceMock.mockReset()

    getTripByIdServiceMock.mockImplementation(async () => tripSummaryMock())
    getEventByIdServiceMock.mockImplementation(async () => eventMock())
    getExpensesServiceMock.mockImplementation(async () => [expenseMock()])
  })

  const ComponentToRender = () => {
    const props = useEventDetailPageModel({
      getTripByIdService: getTripByIdServiceMock,
      getEventByIdService: getEventByIdServiceMock,
      getExpensesService: getExpensesServiceMock,
      deleteEventService: deleteEventServiceMock,
      addEventParticipantsService: addEventParticipantsServiceMock,
      removeEventParticipantService: removeEventParticipantServiceMock,
    })
    return <EventDetailPageView {...props} />
  }

  const setup = async () =>
    renderWithProviders(<ComponentToRender />, {
      initialLocation: `/trips/${tripId}/events/${eventId}`,
      mockRouteTree: {
        id: 'private',
        children: [
          {
            path: '/trips',
            children: [
              { path: '/$tripId/events/$eventId', renderChildren: true },
              { path: '/$tripId/events', component: () => <div data-testid="events-list-page">Events List</div> },
              {
                path: '/$tripId/events/$eventId/edit',
                component: () => <div data-testid="edit-event-page">Edit Event</div>,
              },
            ],
          },
        ],
      },
    })

  // ── Loading ──

  it('should show loading spinner when event is loading', async () => {
    getEventByIdServiceMock.mockImplementation(() => new Promise(() => {}))

    await setup()

    expect(await screen.findByTestId('loading-spinner')).toBeInTheDocument()
  })

  // ── Hero Card ──

  it('should render event name, date, address and description', async () => {
    await setup()

    expect(await screen.findByTestId('event-hero-card')).toBeInTheDocument()
    expect(screen.getByText('Museum Visit')).toBeInTheDocument()
    expect(screen.getByText('Art museum tour')).toBeInTheDocument()
    expect(screen.getByText('123 Main St')).toBeInTheDocument()
  })

  it('should show join button when user is not a participant and event is upcoming', async () => {
    getEventByIdServiceMock.mockImplementation(async () =>
      eventMock({
        participantsIds: ['user-2'],
        startAt: new Date(Date.now() + 86400000).toISOString(),
      }),
    )

    await setup()

    expect(await screen.findByTestId('event-join-button')).toBeInTheDocument()
    expect(screen.queryByTestId('event-leave-button')).not.toBeInTheDocument()
  })

  it('should call joinEvent when join button is clicked', async () => {
    getEventByIdServiceMock.mockImplementation(async () =>
      eventMock({
        participantsIds: ['user-2'],
        startAt: new Date(Date.now() + 86400000).toISOString(),
      }),
    )

    await setup()
    await userEvent.click(await screen.findByTestId('event-join-button'))

    await waitFor(() => {
      expect(addEventParticipantsServiceMock).toHaveBeenCalled()
    })
  })

  it('should show leave button when user is a participant and event is upcoming', async () => {
    await setup()

    expect(await screen.findByTestId('event-leave-button')).toBeInTheDocument()
    expect(screen.queryByTestId('event-join-button')).not.toBeInTheDocument()
  })

  it('should call leaveEvent when leave button is clicked', async () => {
    await setup()
    await userEvent.click(await screen.findByTestId('event-leave-button'))

    await waitFor(() => {
      expect(removeEventParticipantServiceMock).toHaveBeenCalled()
    })
  })

  it('should hide join/leave buttons when event is past', async () => {
    getEventByIdServiceMock.mockImplementation(async () =>
      eventMock({
        startAt: new Date(Date.now() - 86400000 * 2).toISOString(),
        endAt: new Date(Date.now() - 86400000).toISOString(),
      }),
    )

    await setup()

    expect(await screen.findByTestId('event-hero-card')).toBeInTheDocument()
    expect(screen.queryByTestId('event-join-button')).not.toBeInTheDocument()
    expect(screen.queryByTestId('event-leave-button')).not.toBeInTheDocument()
  })

  // ── Metadata Card ──

  it('should show Past status badge for past events', async () => {
    getEventByIdServiceMock.mockImplementation(async () =>
      eventMock({
        startAt: new Date(Date.now() - 86400000 * 2).toISOString(),
        endAt: new Date(Date.now() - 86400000).toISOString(),
      }),
    )

    await setup()

    expect(await screen.findByTestId('event-metadata-card')).toBeInTheDocument()
    expect(screen.getByTestId('metadata-status')).toBeInTheDocument()
    expect(screen.getByText('Past')).toBeInTheDocument()
  })

  it('should show Happening now badge for ongoing events', async () => {
    getEventByIdServiceMock.mockImplementation(async () =>
      eventMock({
        startAt: new Date(Date.now() - 3600000).toISOString(),
        endAt: new Date(Date.now() + 3600000).toISOString(),
      }),
    )

    await setup()

    expect(await screen.findByTestId('event-metadata-card')).toBeInTheDocument()
    expect(screen.getByTestId('metadata-status')).toBeInTheDocument()
    expect(screen.getByText('Happening now')).toBeInTheDocument()
  })

  it('should show event type label in metadata card', async () => {
    await setup()

    expect(await screen.findByTestId('metadata-type')).toBeInTheDocument()
    expect(screen.getByText('Museum')).toBeInTheDocument()
  })

  it('should show estimated cost in metadata card', async () => {
    await setup()

    expect(await screen.findByTestId('metadata-cost')).toBeInTheDocument()
    expect(screen.getByText('Low')).toBeInTheDocument()
  })

  it('should not render metadata card when there is nothing to show', async () => {
    getEventByIdServiceMock.mockImplementation(async () =>
      eventMock({
        metadata: {},
        startAt: new Date(Date.now() + 86400000).toISOString(),
        endAt: new Date(Date.now() + 90000000).toISOString(),
      }),
    )

    await setup()

    expect(await screen.findByTestId('event-hero-card')).toBeInTheDocument()
    expect(screen.queryByTestId('event-metadata-card')).not.toBeInTheDocument()
  })

  // ── Participants Card ──

  it('should render participants card with names when expanded', async () => {
    await setup()

    expect(await screen.findByTestId('event-participants-card')).toBeInTheDocument()
    expect(screen.getByTestId('participant-user-1')).toBeInTheDocument()
    expect(screen.getByTestId('participant-user-2')).toBeInTheDocument()
    expect(screen.getByText('Current User')).toBeInTheDocument()
    expect(screen.getByText('Alice')).toBeInTheDocument()
  })

  it('should collapse and expand participants on toggle', async () => {
    await setup()

    const toggle = await screen.findByTestId('participants-toggle')
    expect(screen.getByTestId('participant-user-1')).toBeInTheDocument()

    await userEvent.click(toggle)
    expect(screen.queryByTestId('participant-user-1')).not.toBeInTheDocument()

    await userEvent.click(toggle)
    expect(screen.getByTestId('participant-user-1')).toBeInTheDocument()
  })

  // ── Expenses Card ──

  it('should render expenses card with total and count', async () => {
    await setup()

    expect(await screen.findByTestId('event-expenses-card')).toBeInTheDocument()
    expect(screen.getByTestId('event-expenses-card')).toHaveTextContent(/Expenses/)
  })

  it('should show expense items when expanded', async () => {
    await setup()

    expect(await screen.findByTestId('expense-item-exp-1')).toBeInTheDocument()
    expect(screen.getByText('Museum Tickets')).toBeInTheDocument()
  })

  it('should collapse expense items on toggle', async () => {
    await setup()

    expect(await screen.findByTestId('expense-item-exp-1')).toBeInTheDocument()

    await userEvent.click(screen.getByTestId('expenses-toggle'))
    expect(screen.queryByTestId('expense-item-exp-1')).not.toBeInTheDocument()
  })

  it('should not render expenses card when there are no expenses', async () => {
    getExpensesServiceMock.mockImplementation(async () => [])

    await setup()

    await waitFor(() => {
      expect(screen.queryByTestId('event-expenses-card')).not.toBeInTheDocument()
    })
  })

  it('should show private expense indicator', async () => {
    getExpensesServiceMock.mockImplementation(async () => [expenseMock({ isPrivate: true })])

    await setup()

    expect(await screen.findByTestId('expense-item-exp-1')).toBeInTheDocument()
  })

  // ── Edit / Delete (canManage) ──

  it('should show edit and delete buttons when user can manage', async () => {
    permissionsState.isAdmin = true

    await setup()

    expect(await screen.findByTestId('edit-event-button')).toBeInTheDocument()
    expect(screen.getByTestId('delete-event-button')).toBeInTheDocument()
  })

  it('should hide edit and delete buttons when user cannot manage', async () => {
    await setup()

    expect(await screen.findByTestId('event-hero-card')).toBeInTheDocument()
    expect(screen.queryByTestId('edit-event-button')).not.toBeInTheDocument()
    expect(screen.queryByTestId('delete-event-button')).not.toBeInTheDocument()
  })

  it('should navigate to edit page when edit button is clicked', async () => {
    permissionsState.isAdmin = true

    await setup()

    await userEvent.click(await screen.findByTestId('edit-event-button'))

    expect(await screen.findByTestId('edit-event-page')).toBeInTheDocument()
  })

  it('should open delete confirmation dialog and confirm deletion', async () => {
    permissionsState.isAdmin = true
    deleteEventServiceMock.mockImplementation(async () => {})

    await setup()

    await userEvent.click(await screen.findByTestId('delete-event-button'))

    expect(screen.getByText('Delete event')).toBeInTheDocument()
    expect(screen.getByText('Are you sure you want to delete this event?')).toBeInTheDocument()

    await userEvent.click(screen.getByTestId('confirm-delete-button'))

    await waitFor(() => {
      expect(deleteEventServiceMock).toHaveBeenCalled()
    })
  })
})

import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { JSX } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type {
  AddEventParticipantsService,
  AddEventService,
  DeleteEventService,
  GenerateEventsService,
  GetEventsService,
  RemoveEventParticipantService,
  UpdateEventService,
} from '@/services/event'
import type { GetTripByIdService } from '@/services/trips'
import type { PermissionKey } from '@/types/permissions-types'
import type { TripSummary } from '@/types/trip-types'
import { renderWithProviders } from '@/utils/tests/render-with-providers'
import { useEventsPageModel } from './page-model'
import { EventsPageView } from './page-view'

const permissionsState = {
  isAdmin: false,
  permissions: new Set<PermissionKey>(['Events.Add']),
}

vi.mock('@/hooks/helpers/use-permissions', () => ({
  usePermissions: () => ({
    isAdmin: permissionsState.isAdmin,
    permissions: permissionsState.permissions,
    hasPermission: (permission: PermissionKey) =>
      permissionsState.permissions.has(permission) || permissionsState.isAdmin,
    hasAnyPermission: () => true,
    hasAllPermission: () => true,
    canManageExpense: () => false,
    canManageEvent: () => permissionsState.isAdmin,
  }),
}))

vi.mock('@/stores/auth-store', () => ({
  useAuthStore: (selector: (s: object) => void) =>
    selector({
      userSummary: { id: 'user-1' },
    }),
}))

describe('<EventsPage />', () => {
  const getTripByIdServiceMock = vi.fn<GetTripByIdService>()
  const getEventsServiceMock = vi.fn<GetEventsService>()
  const generateEventsServiceMock = vi.fn<GenerateEventsService>()
  const addEventServiceMock = vi.fn<AddEventService>()
  const updateEventServiceMock = vi.fn<UpdateEventService>()
  const deleteEventServiceMock = vi.fn<DeleteEventService>()
  const addEventParticipantsServiceMock = vi.fn<AddEventParticipantsService>()
  const removeEventParticipantServiceMock = vi.fn<RemoveEventParticipantService>()

  const tripId = 'trip-123'

  const tripSummaryMock: TripSummary = {
    id: tripId,
    name: 'Summer Trip',
    destination: 'Beach',
    startAt: new Date('2026-07-01'),
    endAt: new Date('2026-07-10'),
    finished: false,
    createdBy: 'user-1',
    createdAt: new Date(),
    updatedAt: new Date(),
    participants: [
      {
        tripId,
        userId: 'user-1',
        name: 'Current User',
        isAdmin: true,
        avatar: { url: '', initials: 'CU', color: '#111' },
      },
      { tripId, userId: 'user-2', name: 'Alice', isAdmin: false, avatar: { url: '', initials: 'A', color: '#222' } },
    ],
  }

  const eventsMock = [
    {
      id: 'event-1',
      name: 'Museum Visit',
      description: 'Art museum',
      address: '123 Main St',
      startAt: '2026-07-02T10:00:00.000Z',
      endAt: '2026-07-02T12:00:00.000Z',
      participantsIds: ['user-1', 'user-2'],
      metadata: { activityType: 'museum', avgCost: 'low' },
      createdBy: 'user-1',
    },
  ]

  beforeEach(() => {
    vi.clearAllMocks()
    permissionsState.isAdmin = false
    permissionsState.permissions = new Set<PermissionKey>(['Events.Add'])

    getTripByIdServiceMock.mockReset()
    getEventsServiceMock.mockReset()
    generateEventsServiceMock.mockReset()
    addEventServiceMock.mockReset()
    updateEventServiceMock.mockReset()
    deleteEventServiceMock.mockReset()
    addEventParticipantsServiceMock.mockReset()
    removeEventParticipantServiceMock.mockReset()

    getTripByIdServiceMock.mockImplementation(async () => tripSummaryMock)
    getEventsServiceMock.mockImplementation(async () => eventsMock)
  })

  const EventsPageComponent = () => {
    const props = useEventsPageModel({
      getTripByIdService: getTripByIdServiceMock,
      getEventsService: getEventsServiceMock,
      generateEventsService: generateEventsServiceMock,
      addEventService: addEventServiceMock,
      updateEventService: updateEventServiceMock,
      deleteEventService: deleteEventServiceMock,
      addEventParticipantsService: addEventParticipantsServiceMock,
      removeEventParticipantService: removeEventParticipantServiceMock,
    })
    return <EventsPageView {...props} />
  }

  const setup = (component: JSX.Element) =>
    renderWithProviders(component, {
      initialLocation: `/trips/${tripId}/events`,
      mockRouteTree: {
        id: 'private',
        children: [
          {
            path: '/trips',
            children: [
              { path: '/$tripId/events', renderChildren: true },
              { path: '/$tripId/not-found', component: () => <div data-testid="not-found-page">Not Found</div> },
            ],
          },
        ],
      },
    })

  it('should show loading state', async () => {
    getEventsServiceMock.mockImplementation(() => new Promise(() => {}))
    await setup(<EventsPageComponent />)

    expect(await screen.findByText('Events')).toBeInTheDocument()
  })

  it('should show empty state when there are no events', async () => {
    getEventsServiceMock.mockImplementation(async () => [])

    await setup(<EventsPageComponent />)

    expect(await screen.findByText('No event yet')).toBeInTheDocument()
    expect(screen.getByText('Add event')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /generate with ai/i })).toBeInTheDocument()
  })

  it('should hide action buttons in empty state when user lacks permission', async () => {
    permissionsState.permissions = new Set<PermissionKey>([])
    getEventsServiceMock.mockImplementation(async () => [])

    await setup(<EventsPageComponent />)

    expect(await screen.findByText('No event yet')).toBeInTheDocument()
    expect(screen.queryByText('Add event')).not.toBeInTheDocument()
    expect(screen.queryByText('Generate with AI')).not.toBeInTheDocument()
  })

  it('should render events list', async () => {
    await setup(<EventsPageComponent />)

    expect(await screen.findByText('Museum Visit')).toBeInTheDocument()
    expect(screen.getByText('Art museum')).toBeInTheDocument()
    expect(screen.getByText('123 Main St')).toBeInTheDocument()
  })

  it('should navigate to not-found when trip does not exist', async () => {
    getTripByIdServiceMock.mockImplementation(async () => undefined as never)

    await setup(<EventsPageComponent />)

    expect(await screen.findByTestId('not-found-page')).toBeInTheDocument()
  })

  it('should open add event drawer when clicking add event button', async () => {
    await setup(<EventsPageComponent />)

    await userEvent.click(await screen.findByText('Add event'))

    expect(screen.getByText('Add place')).toBeInTheDocument()
  })
})

import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { GetParticipantPermissionsService, UpdateParticipantPermissionsService } from '@/services/participants'
import type { GetTripByIdService } from '@/services/trips'
import type { Permission } from '@/types/permissions-types'
import type { TripSummary } from '@/types/trip-types'
import { renderWithProviders } from '@/utils/tests/render-with-providers'
import { groupedPermissions } from '../create-trip/page-model'
import { useParticipantPermissionsPageModel } from './page-model'
import { ParticipantPermissionsPageView } from './page-view'

describe('<ParticipantPermissionsPage />', () => {
  const getTripByIdServiceMock = vi.fn<GetTripByIdService>()
  const getParticipantPermissionsServiceMock = vi.fn<GetParticipantPermissionsService>()
  const updateParticipantPermissionsServiceMock = vi.fn<UpdateParticipantPermissionsService>()

  const tripId = 'trip-123'
  const participantId = 'user-2'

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
      { tripId, userId: 'user-1', name: 'Admin', isAdmin: true, avatar: { url: '', initials: 'A', color: '#111' } },
      { tripId, userId: 'user-2', name: 'Alice', isAdmin: false, avatar: { url: '', initials: 'Al', color: '#222' } },
    ],
  }

  const permissionsMock: Permission[] = [
    { module: 'Events.Add', value: 'true' },
    { module: 'Expenses.Add', value: 'false' },
  ]

  beforeEach(() => {
    vi.clearAllMocks()

    getTripByIdServiceMock.mockReset()
    getParticipantPermissionsServiceMock.mockReset()
    updateParticipantPermissionsServiceMock.mockReset()

    getTripByIdServiceMock.mockImplementation(async () => tripSummaryMock)
    getParticipantPermissionsServiceMock.mockImplementation(async () => ({
      isAdmin: false,
      permissions: permissionsMock,
    }))
  })

  const ComponentToRender = () => {
    const props = useParticipantPermissionsPageModel({
      getTripByIdService: getTripByIdServiceMock,
      getParticipantPermissionsService: getParticipantPermissionsServiceMock,
      updateParticipantPermissionsService: updateParticipantPermissionsServiceMock,
    })
    return <ParticipantPermissionsPageView {...props} />
  }

  const setup = async () =>
    renderWithProviders(<ComponentToRender />, {
      initialLocation: `/trips/${tripId}/participants/${participantId}/permissions`,
      mockRouteTree: {
        id: 'private',
        children: [
          {
            path: '/trips',
            children: [
              { path: '/$tripId/participants/$participantId/permissions', renderChildren: true },
              { path: '/$tripId/not-found', component: () => <div data-testid="not-found-page">Not Found</div> },
              {
                path: '/$tripId/participants',
                component: () => <div data-testid="participants-page">Participants</div>,
              },
            ],
          },
        ],
      },
    })

  it('should render page header', async () => {
    await setup()
    expect(await screen.findByText('Participant permissions')).toBeInTheDocument()
  })

  it('should render permission groups and switches', async () => {
    await setup()

    await waitFor(() => {
      for (const group of groupedPermissions) {
        expect(screen.getByText(group.groupLabel)).toBeInTheDocument()

        for (const permission of group.permissions) {
          expect(screen.getByText(permission.label)).toBeInTheDocument()
        }
      }
    })
  })

  it('should reflect existing permission values', async () => {
    await setup()

    const addEventSwitch = await screen.findByTestId('Events.Add-permission-switch')
    expect(addEventSwitch).toHaveAttribute('aria-checked', 'true')

    const addExpenseSwitch = await screen.findByTestId('Expenses.Add-permission-switch')
    expect(addExpenseSwitch).toHaveAttribute('aria-checked', 'false')
  })

  it('should toggle permission switch on click', async () => {
    await setup()

    const addExpenseSwitch = await screen.findByTestId('Expenses.Add-permission-switch')
    expect(addExpenseSwitch).toHaveAttribute('aria-checked', 'false')

    await userEvent.click(addExpenseSwitch)
    expect(addExpenseSwitch).toHaveAttribute('aria-checked', 'true')

    await userEvent.click(addExpenseSwitch)
    expect(addExpenseSwitch).toHaveAttribute('aria-checked', 'false')
  })

  it('should call update service on save', async () => {
    updateParticipantPermissionsServiceMock.mockImplementation(async () => {})

    await setup()

    const saveButton = await screen.findByTestId('save-participant-permissions-button')
    await userEvent.click(saveButton)

    await waitFor(() => {
      expect(updateParticipantPermissionsServiceMock).toHaveBeenCalled()
    })
  })

  it('should navigate to participants page on save success', async () => {
    updateParticipantPermissionsServiceMock.mockImplementation(async () => {})

    await setup()

    const saveButton = await screen.findByTestId('save-participant-permissions-button')
    await userEvent.click(saveButton)

    expect(await screen.findByTestId('participants-page')).toBeInTheDocument()
  })

  it('should navigate to not-found when trip does not exist', async () => {
    getTripByIdServiceMock.mockImplementation(async () => undefined as never)

    await setup()

    expect(await screen.findByTestId('not-found-page')).toBeInTheDocument()
  })
})

import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { groupedPermissions } from '@/pages/create-trip/page-model'
import type { GetTripByIdService, GetTripPermissionsService, UpdateTripPermissionsService } from '@/services/trips'
import { renderWithProviders } from '@/utils/tests/render-with-providers'
import { useTripSettingsPermissionsPageModel } from './page-model'
import { TripSettingsPermissionsPageView } from './page-view'

describe('<TripSettingsPermissionsPage />', () => {
  const getTripByIdServiceMock = vi.fn<GetTripByIdService>()
  const getTripPermissionsServiceMock = vi.fn<GetTripPermissionsService>()
  const updateTripPermissionsServiceMock = vi.fn<UpdateTripPermissionsService>()

  beforeEach(() => {
    getTripByIdServiceMock.mockReset()
    getTripPermissionsServiceMock.mockReset()
    updateTripPermissionsServiceMock.mockReset()

    getTripByIdServiceMock.mockResolvedValue({
      id: 'trip-1',
      name: 'Trip to Tokyo',
      destination: 'Tokyo',
      startAt: new Date('2026-05-01'),
      endAt: new Date('2026-05-10'),
      finished: false,
      createdBy: 'user-1',
      createdAt: new Date('2026-04-01'),
      updatedAt: new Date('2026-04-01'),
      participants: [
        {
          tripId: 'trip-1',
          userId: 'participant-1',
          name: 'Ana',
          isAdmin: false,
          avatar: { url: '', initials: 'A', color: '#000' },
        },
        {
          tripId: 'trip-1',
          userId: 'participant-2',
          name: 'Bruno',
          isAdmin: false,
          avatar: { url: '', initials: 'B', color: '#111' },
        },
      ],
    })

    getTripPermissionsServiceMock.mockResolvedValue({
      permissions: [
        { module: 'Invitations.InviteOtherParticipants', value: 'true' },
        { module: 'Events.Add', value: 'false' },
      ],
    })

    updateTripPermissionsServiceMock.mockResolvedValue()
  })

  const expectLatestCallToMatch = (expectedPayload: unknown) => {
    expect(updateTripPermissionsServiceMock).toHaveBeenCalled()

    const latestCall = updateTripPermissionsServiceMock.mock.calls.at(-1)

    expect(latestCall?.[0]).toEqual(expectedPayload)
  }

  const ComponentToRender = () => {
    const props = useTripSettingsPermissionsPageModel({
      getTripByIdService: getTripByIdServiceMock,
      getTripPermissionsService: getTripPermissionsServiceMock,
      updateTripPermissionsService: updateTripPermissionsServiceMock,
    })

    return <TripSettingsPermissionsPageView {...props} />
  }

  const setup = async () =>
    renderWithProviders(<ComponentToRender />, {
      initialLocation: '/trips/trip-1/settings/permissions',
      mockRoutes: [
        {
          path: '/trips/$tripId/settings/permissions',
        },
        {
          path: '/trips/$tripId/settings',
        },
      ],
    })

  it('renders grouped permissions using the create-trip UX structure', async () => {
    await setup()

    await waitFor(() => expect(screen.getByTestId('trip-permissions-form')).toBeInTheDocument())

    for (const group of groupedPermissions) {
      expect(screen.getByText(group.groupLabel)).toBeInTheDocument()
    }

    expect(screen.getByTestId('Invitations.InviteOtherParticipants-permission-switch')).toHaveAttribute(
      'aria-checked',
      'true',
    )
    expect(screen.getByTestId('Events.Add-permission-switch')).toHaveAttribute('aria-checked', 'false')
  })

  it('submits selected participants when apply-to-all is disabled', async () => {
    await setup()

    await waitFor(() => {
      expect(screen.getByTestId('location-path')).toHaveTextContent('/trips/trip-1/settings/permissions')
    })

    await waitFor(() => expect(screen.getByTestId('participant-selection-list')).toBeInTheDocument())

    await userEvent.click(screen.getByTestId('Events.Add-permission-switch'))
    await userEvent.click(screen.getByTestId('participant-checkbox-participant-1'))
    await userEvent.click(screen.getByTestId('save-trip-permissions-button'))

    await waitFor(() =>
      expectLatestCallToMatch(
        expect.objectContaining({
          tripId: 'trip-1',
          applyToAllParticipants: false,
          participantIds: ['participant-1'],
        }),
      ),
    )
  })

  it('submits without participant ids when apply-to-all is enabled', async () => {
    await setup()

    await waitFor(() => expect(screen.getByTestId('apply-to-all-checkbox')).toBeInTheDocument())

    await userEvent.click(screen.getByTestId('apply-to-all-checkbox'))
    await userEvent.click(screen.getByTestId('save-trip-permissions-button'))

    await waitFor(() =>
      expectLatestCallToMatch(
        expect.objectContaining({
          tripId: 'trip-1',
          applyToAllParticipants: true,
          participantIds: [],
        }),
      ),
    )
  })
})

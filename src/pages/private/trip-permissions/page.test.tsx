import { act, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { groupedPermissions } from '@/pages/private/create-trip/page-model'
import type { GetTripByIdService, GetTripPermissionsService, UpdateTripPermissionsService } from '@/services/trips'
import type { Permission } from '@/types/permissions-types'
import type { TripSummary } from '@/types/trip-types'
import { renderWithProviders } from '@/utils/tests/render-with-providers'
import { useTripPermissionsPageModel } from './page-model'
import { TripPermissionsPageView } from './page-view'

const createDeferred = <T,>() => {
  let resolve!: (value: T) => void
  const promise = new Promise<T>(resolvedValue => {
    resolve = resolvedValue
  })
  return { promise, resolve }
}

const tripSummaryMock: TripSummary = {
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
    {
      tripId: 'trip-1',
      userId: 'admin-1',
      name: 'Admin User',
      isAdmin: true,
      avatar: { url: '', initials: 'AU', color: '#222' },
    },
  ],
}

describe('<TripPermissionsPage />', () => {
  const getTripByIdServiceMock = vi.fn<GetTripByIdService>()
  const getTripPermissionsServiceMock = vi.fn<GetTripPermissionsService>()
  const updateTripPermissionsServiceMock = vi.fn<UpdateTripPermissionsService>()

  beforeEach(() => {
    getTripByIdServiceMock.mockReset()
    getTripPermissionsServiceMock.mockReset()
    updateTripPermissionsServiceMock.mockReset()

    getTripByIdServiceMock.mockResolvedValue(tripSummaryMock)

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
    const props = useTripPermissionsPageModel({
      getTripByIdService: getTripByIdServiceMock,
      getTripPermissionsService: getTripPermissionsServiceMock,
      updateTripPermissionsService: updateTripPermissionsServiceMock,
    })

    return <TripPermissionsPageView {...props} />
  }

  const setup = async () =>
    renderWithProviders(<ComponentToRender />, {
      initialLocation: '/trips/trip-1/settings/permissions',
      mockRouteTree: {
        id: 'private',
        children: [
          {
            path: '/trips',
            children: [
              {
                path: '/$tripId/settings/permissions',
                renderChildren: true,
              },
              {
                path: '/$tripId/settings',
                renderChildren: true,
              },
            ],
          },
        ],
      },
    })

  it('renders loading state before data loads', async () => {
    const tripDeferred = createDeferred<TripSummary>()
    const permissionsDeferred = createDeferred<{ permissions: Permission[] }>()

    getTripByIdServiceMock.mockImplementationOnce(() => tripDeferred.promise)
    getTripPermissionsServiceMock.mockImplementationOnce(() => permissionsDeferred.promise)

    await setup()

    expect(screen.queryByTestId('trip-permissions-form')).not.toBeInTheDocument()
    expect(screen.queryByTestId('participant-selection-list')).not.toBeInTheDocument()

    await act(async () => {
      tripDeferred.resolve(tripSummaryMock)
      permissionsDeferred.resolve({
        permissions: [
          { module: 'Invitations.InviteOtherParticipants', value: 'true' },
          { module: 'Events.Add', value: 'false' },
        ],
      })
    })

    await waitFor(() => {
      expect(screen.getByTestId('trip-permissions-form')).toBeInTheDocument()
    })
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
    expect(screen.getByTestId('Trip.Edit-permission-switch')).toHaveAttribute('aria-checked', 'false')
    expect(screen.getByTestId('Events.Add-permission-switch')).toHaveAttribute('aria-checked', 'false')
  })

  it('excludes admin participants from the selection list', async () => {
    await setup()

    await waitFor(() => expect(screen.getByTestId('participant-selection-list')).toBeInTheDocument())

    expect(screen.getByTestId('participant-checkbox-participant-1')).toBeInTheDocument()
    expect(screen.getByTestId('participant-checkbox-participant-2')).toBeInTheDocument()
    expect(screen.queryByTestId('participant-checkbox-admin-1')).not.toBeInTheDocument()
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
          permissions: expect.arrayContaining([{ module: 'Trip.Edit', value: 'false' }]),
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

  it('navigates back to settings page after successful save', async () => {
    await setup()

    await waitFor(() => expect(screen.getByTestId('trip-permissions-form')).toBeInTheDocument())

    await userEvent.click(screen.getByTestId('apply-to-all-checkbox'))
    await userEvent.click(screen.getByTestId('save-trip-permissions-button'))

    await waitFor(() => {
      expect(screen.getByTestId('location-path')).toHaveTextContent('/trips/trip-1/settings')
    })
  })

  it('disables save button while saving', async () => {
    const saveDeferred = createDeferred<void>()

    updateTripPermissionsServiceMock.mockImplementationOnce(() => saveDeferred.promise)

    await setup()

    await waitFor(() => expect(screen.getByTestId('trip-permissions-form')).toBeInTheDocument())

    const saveButton = screen.getByTestId('save-trip-permissions-button')
    expect(saveButton).not.toBeDisabled()

    await userEvent.click(screen.getByTestId('apply-to-all-checkbox'))
    await userEvent.click(saveButton)

    await waitFor(() => {
      expect(screen.getByTestId('save-trip-permissions-button')).toBeDisabled()
    })

    await act(async () => {
      saveDeferred.resolve()
    })

    await waitFor(() => {
      expect(screen.getByTestId('location-path')).toHaveTextContent('/trips/trip-1/settings')
    })
  })

  it('shows participant selection list when apply-to-all is disabled', async () => {
    await setup()

    await waitFor(() => expect(screen.getByTestId('trip-permissions-form')).toBeInTheDocument())

    expect(screen.getByTestId('participant-selection-list')).toBeInTheDocument()
    expect(screen.getAllByTestId(/^participant-checkbox-/)).toHaveLength(2)
  })

  it('hides participant selection list when apply-to-all is enabled', async () => {
    await setup()

    await waitFor(() => expect(screen.getByTestId('trip-permissions-form')).toBeInTheDocument())

    await userEvent.click(screen.getByTestId('apply-to-all-checkbox'))

    expect(screen.queryByTestId('participant-selection-list')).not.toBeInTheDocument()
  })

  it('allows toggling individual permission switches', async () => {
    await setup()

    await waitFor(() => expect(screen.getByTestId('trip-permissions-form')).toBeInTheDocument())

    const eventsSwitch = screen.getByTestId('Events.Add-permission-switch')
    expect(eventsSwitch).toHaveAttribute('aria-checked', 'false')

    await userEvent.click(eventsSwitch)

    expect(screen.getByTestId('Events.Add-permission-switch')).toHaveAttribute('aria-checked', 'true')
  })

  it('back button does not call save service when clicked', async () => {
    await setup()

    await waitFor(() => expect(screen.getByTestId('trip-permissions-form')).toBeInTheDocument())

    await userEvent.click(screen.getByTestId('Events.Add-permission-switch'))
    await userEvent.click(screen.getByTestId('participant-checkbox-participant-1'))

    await userEvent.click(screen.getByRole('link', { name: /back/i }))

    expect(updateTripPermissionsServiceMock).not.toHaveBeenCalled()
  })

  it('renders back button with correct link', async () => {
    await setup()

    await waitFor(() => expect(screen.getByTestId('trip-permissions-form')).toBeInTheDocument())

    const backLink = screen.getByRole('link', { name: /back/i })
    expect(backLink).toHaveAttribute('href', '/trips/trip-1/settings')
  })
})

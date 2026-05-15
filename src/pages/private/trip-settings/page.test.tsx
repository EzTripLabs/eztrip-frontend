import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { DeleteTripService, GetTripByIdService } from '@/services/trips'
import type { TripSummary } from '@/types/trip-types'
import { renderWithProviders } from '@/utils/tests/render-with-providers'
import { useTripSettingsPageModel } from './page-model'
import { TripSettingsPageView } from './page-view'

vi.mock('@tanstack/react-router', async importOriginal => {
  const actual = await importOriginal<typeof import('@tanstack/react-router')>()
  return {
    ...actual,
    useParams: () => ({ tripId: 'trip-1' }),
  }
})

vi.mock('@/hooks/helpers/use-permissions', () => ({
  usePermissions: () => ({ isAdmin: true }),
}))
vi.mock('@/components/page-header', () => ({
  PageHeader: ({ title }: { title: string }) => <div>{title}</div>,
}))

const tripSummaryMock: TripSummary = {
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
}

describe('<TripSettingsPage />', () => {
  const getTripByIdServiceMock = vi.fn<GetTripByIdService>()
  const deleteTripServiceMock = vi.fn<DeleteTripService>()

  beforeEach(() => {
    getTripByIdServiceMock.mockReset()
    deleteTripServiceMock.mockReset()
    getTripByIdServiceMock.mockResolvedValue(tripSummaryMock)
    deleteTripServiceMock.mockResolvedValue()
  })

  const ComponentToRender = () => {
    const props = useTripSettingsPageModel({
      getTripByIdService: getTripByIdServiceMock,
      deleteTripService: deleteTripServiceMock,
    })
    return <TripSettingsPageView {...props} />
  }

  const setup = async () =>
    renderWithProviders(<ComponentToRender />, {
      initialLocation: '/trips/trip-1/settings',
      mockRouteTree: {
        id: 'private',
        children: [
          {
            path: '/trips',
            children: [
              { path: '/$tripId/settings', renderChildren: true },
              { path: '/$tripId/settings/details', renderChildren: true },
              { path: '/$tripId/settings/permissions', renderChildren: true },
            ],
          },
        ],
      },
    })

  it('opens delete modal and enables confirm only when typed name matches exactly', async () => {
    await setup()

    await userEvent.click(screen.getByTestId('trip-settings-delete-link'))

    const confirmButton = screen.getByTestId('trip-delete-confirm-button')
    expect(confirmButton).toBeDisabled()

    await userEvent.type(screen.getByTestId('trip-delete-confirmation-input'), 'Trip to Tok')
    expect(confirmButton).toBeDisabled()

    await userEvent.clear(screen.getByTestId('trip-delete-confirmation-input'))
    await userEvent.type(screen.getByTestId('trip-delete-confirmation-input'), 'Trip to Tokyo')
    expect(confirmButton).not.toBeDisabled()
  })

  it('deletes trip on success', async () => {
    await setup()

    await userEvent.click(screen.getByTestId('trip-settings-delete-link'))
    await userEvent.type(screen.getByTestId('trip-delete-confirmation-input'), 'Trip to Tokyo')
    await userEvent.click(screen.getByTestId('trip-delete-confirm-button'))

    await waitFor(() => {
      expect(deleteTripServiceMock).toHaveBeenCalledWith('trip-1')
    })

    await waitFor(() => {
      expect(screen.queryByTestId('trip-delete-confirmation-input')).not.toBeInTheDocument()
    })
  })

  it('cancel closes modal and clears confirmation input', async () => {
    await setup()

    await userEvent.click(screen.getByTestId('trip-settings-delete-link'))
    await userEvent.type(screen.getByTestId('trip-delete-confirmation-input'), 'Trip to Tokyo')
    await userEvent.click(screen.getByRole('button', { name: /cancel/i }))

    await userEvent.click(screen.getByTestId('trip-settings-delete-link'))
    expect(screen.getByTestId('trip-delete-confirmation-input')).toHaveValue('')
  })
})

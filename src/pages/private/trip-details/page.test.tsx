import { act, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { GetTripByIdService, UpdateTripService } from '@/services/trips'
import type { TripSummary } from '@/types/trip-types'
import { renderWithProviders } from '@/utils/tests/render-with-providers'
import { useTripDetailsPageModel } from './page-model'
import { TripDetailsPageView } from './page-view'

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
  startAt: new Date('2026-05-01T00:00:00.000Z'),
  endAt: new Date('2026-05-10T00:00:00.000Z'),
  finished: false,
  createdBy: 'user-1',
  createdAt: new Date('2026-04-01T00:00:00.000Z'),
  updatedAt: new Date('2026-04-01T00:00:00.000Z'),
  participants: [],
}

describe('<TripDetailsPage />', () => {
  const getTripByIdServiceMock = vi.fn<GetTripByIdService>()
  const updateTripServiceMock = vi.fn<UpdateTripService>()

  beforeEach(() => {
    getTripByIdServiceMock.mockReset()
    updateTripServiceMock.mockReset()

    getTripByIdServiceMock.mockResolvedValue(tripSummaryMock)
    updateTripServiceMock.mockResolvedValue()
  })

  const ComponentToRender = () => {
    const props = useTripDetailsPageModel({
      getTripByIdService: getTripByIdServiceMock,
      updateTripService: updateTripServiceMock,
    })

    return <TripDetailsPageView {...props} />
  }

  const setup = async () =>
    renderWithProviders(<ComponentToRender />, {
      initialLocation: '/trips/trip-1/settings/details',
      mockRouteTree: {
        id: 'private',
        children: [
          {
            path: '/trips',
            children: [
              {
                path: '/$tripId/settings/details',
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

  it('renders loading state before trip data loads', async () => {
    const tripDeferred = createDeferred<TripSummary>()

    getTripByIdServiceMock.mockImplementationOnce(() => tripDeferred.promise)

    await setup()

    expect(screen.queryByTestId('trip-details-form')).not.toBeInTheDocument()

    await act(async () => {
      tripDeferred.resolve(tripSummaryMock)
    })

    await waitFor(() => {
      expect(screen.getByTestId('trip-details-form')).toBeInTheDocument()
    })
  })

  it('fills the form with the loaded trip informations', async () => {
    await setup()

    await waitFor(() => expect(screen.getByTestId('trip-details-form')).toBeInTheDocument())

    expect(screen.getByTestId('name-input')).toHaveValue('Trip to Tokyo')
    expect(screen.getByTestId('destination-input')).toHaveValue('Tokyo')
    expect(screen.getByTestId('date-range-picker-trigger')).toHaveTextContent(/2026.*2026/)
    expect(screen.getByTestId('save-trip-details-button')).toBeDisabled()
  })

  it('enables save only when the form differs from the loaded trip', async () => {
    await setup()

    await waitFor(() => expect(screen.getByTestId('trip-details-form')).toBeInTheDocument())

    const saveButton = screen.getByTestId('save-trip-details-button')
    const nameInput = screen.getByTestId('name-input')

    expect(saveButton).toBeDisabled()

    await userEvent.clear(nameInput)
    await userEvent.type(nameInput, 'Trip to Kyoto')

    expect(saveButton).not.toBeDisabled()

    await userEvent.clear(nameInput)
    await userEvent.type(nameInput, 'Trip to Tokyo')

    await waitFor(() => {
      expect(saveButton).toBeDisabled()
    })
  })

  it('shows validation errors for invalid text fields', async () => {
    await setup()

    await waitFor(() => expect(screen.getByTestId('trip-details-form')).toBeInTheDocument())

    await userEvent.clear(screen.getByTestId('name-input'))
    await userEvent.clear(screen.getByTestId('destination-input'))
    await userEvent.click(screen.getByTestId('save-trip-details-button'))

    expect(await screen.findByTestId('name-error')).toHaveTextContent('Name must be at least 2 characters')
    expect(screen.getByTestId('destination-error')).toHaveTextContent('Destination must be at least 2 characters')
    expect(updateTripServiceMock).not.toHaveBeenCalled()
  })

  it('submits the edited trip informations', async () => {
    await setup()

    await waitFor(() => expect(screen.getByTestId('trip-details-form')).toBeInTheDocument())

    await userEvent.clear(screen.getByTestId('name-input'))
    await userEvent.type(screen.getByTestId('name-input'), 'Trip to Kyoto')
    await userEvent.clear(screen.getByTestId('destination-input'))
    await userEvent.type(screen.getByTestId('destination-input'), 'Kyoto')
    await userEvent.click(screen.getByTestId('save-trip-details-button'))

    await waitFor(() => {
      expect(updateTripServiceMock).toHaveBeenCalled()
    })

    expect(updateTripServiceMock.mock.calls.at(-1)?.[0]).toEqual({
      tripId: 'trip-1',
      name: 'Trip to Kyoto',
      destination: 'Kyoto',
      startAt: new Date('2026-05-01T00:00:00.000Z'),
      endAt: new Date('2026-05-10T00:00:00.000Z'),
    })
  })

  it('navigates back to settings after successful save', async () => {
    await setup()

    await waitFor(() => expect(screen.getByTestId('trip-details-form')).toBeInTheDocument())

    await userEvent.clear(screen.getByTestId('name-input'))
    await userEvent.type(screen.getByTestId('name-input'), 'Trip to Kyoto')
    await userEvent.click(screen.getByTestId('save-trip-details-button'))

    await waitFor(() => {
      expect(screen.getByTestId('location-path')).toHaveTextContent('/trips/trip-1/settings')
    })
  })

  it('disables save button while saving', async () => {
    const saveDeferred = createDeferred<void>()

    updateTripServiceMock.mockImplementationOnce(() => saveDeferred.promise)

    await setup()

    await waitFor(() => expect(screen.getByTestId('trip-details-form')).toBeInTheDocument())

    const saveButton = screen.getByTestId('save-trip-details-button')
    expect(saveButton).toBeDisabled()

    await userEvent.clear(screen.getByTestId('name-input'))
    await userEvent.type(screen.getByTestId('name-input'), 'Trip to Kyoto')

    expect(saveButton).not.toBeDisabled()

    await userEvent.click(saveButton)

    await waitFor(() => {
      expect(saveButton).toBeDisabled()
    })

    await act(async () => {
      saveDeferred.resolve()
    })

    await waitFor(() => {
      expect(screen.getByTestId('location-path')).toHaveTextContent('/trips/trip-1/settings')
    })
  })

  it('back button does not call save service when clicked', async () => {
    await setup()

    await waitFor(() => expect(screen.getByTestId('trip-details-form')).toBeInTheDocument())

    await userEvent.clear(screen.getByTestId('name-input'))
    await userEvent.type(screen.getByTestId('name-input'), 'Trip to Osaka')
    await userEvent.click(screen.getByRole('link', { name: /back/i }))

    expect(updateTripServiceMock).not.toHaveBeenCalled()
  })
})

import { screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { renderWithProviders } from '@/utils/tests/render-with-providers'
import { TripNotFoundPage } from '.'

const countdownState = { secondsRemaining: 7 }

vi.mock('@/hooks/helpers/use-countdown', () => ({
  useCountdown: () => ({
    secondsRemaining: countdownState.secondsRemaining,
  }),
}))

describe('<TripNotFoundPage />', () => {
  it('should show trip not found message', async () => {
    countdownState.secondsRemaining = 7

    await renderWithProviders(<TripNotFoundPage />, {
      initialLocation: '/trips/trip-1/not-found',
      mockRouteTree: {
        id: 'private',
        children: [
          {
            path: '/trips',
            children: [{ path: '/$tripId/not-found', renderChildren: true }],
          },
        ],
      },
    })

    expect(screen.getByText('Trip not found')).toBeInTheDocument()
  })

  it('should show redirecting message when countdown is 5 or less', async () => {
    countdownState.secondsRemaining = 3

    await renderWithProviders(<TripNotFoundPage />, {
      initialLocation: '/trips/trip-1/not-found',
      mockRouteTree: {
        id: 'private',
        children: [
          {
            path: '/trips',
            children: [{ path: '/$tripId/not-found', renderChildren: true }],
          },
        ],
      },
    })

    expect(screen.getByText(/Redirecting in/)).toBeInTheDocument()
  })

  it('should NOT show redirecting message when countdown is above 5', async () => {
    countdownState.secondsRemaining = 7

    await renderWithProviders(<TripNotFoundPage />, {
      initialLocation: '/trips/trip-1/not-found',
      mockRouteTree: {
        id: 'private',
        children: [
          {
            path: '/trips',
            children: [{ path: '/$tripId/not-found', renderChildren: true }],
          },
        ],
      },
    })

    expect(screen.queryByText(/Redirecting in/)).not.toBeInTheDocument()
  })
})

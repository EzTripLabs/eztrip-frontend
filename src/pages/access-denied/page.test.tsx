import { screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { renderWithProviders } from '@/utils/tests/render-with-providers'
import { AccessDeniedPage } from './page'

const countdownState = { secondsRemaining: 7 }

vi.mock('@/hooks/helpers/use-countdown', () => ({
  useCountdown: () => ({
    secondsRemaining: countdownState.secondsRemaining,
  }),
}))

describe('<AccessDeniedPage />', () => {
  it('should render access denied message and home button', async () => {
    countdownState.secondsRemaining = 7

    await renderWithProviders(<AccessDeniedPage onReachingZero={() => {}} />, { initialLocation: '/access-denied' })

    expect(screen.getByText('Access denied')).toBeInTheDocument()
    expect(screen.getByText('Redirecting in 7 seconds')).toBeInTheDocument()
    expect(screen.getByText('Back to home')).toBeInTheDocument()
  })

  it('should update description when countdown decreases', async () => {
    countdownState.secondsRemaining = 3

    await renderWithProviders(<AccessDeniedPage onReachingZero={() => {}} />, { initialLocation: '/access-denied' })

    expect(screen.getByText('Redirecting in 3 seconds')).toBeInTheDocument()
  })

  it('should have a link to trips page', async () => {
    countdownState.secondsRemaining = 7

    await renderWithProviders(<AccessDeniedPage onReachingZero={() => {}} />, { initialLocation: '/access-denied' })

    expect(screen.getByRole('link', { name: 'Back to home' })).toHaveAttribute('href', '/trips')
  })
})

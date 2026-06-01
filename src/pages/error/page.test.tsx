import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { renderWithProviders } from '@/utils/tests/render-with-providers'
import { RouteErrorPage } from './page'

describe('<RouteErrorPage />', () => {
  it('should render error message and back to home button', async () => {
    await renderWithProviders(<RouteErrorPage />, {
      initialLocation: '/error',
    })

    expect(screen.getByText('Unexpected error')).toBeInTheDocument()
    expect(
      screen.getByText('There was a problem loading this page. Please try again in a few moments.'),
    ).toBeInTheDocument()
    expect(screen.getByText('Back to home')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Back to home' })).toHaveAttribute('href', '/trips')
  })
})

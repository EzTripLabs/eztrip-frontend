import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { renderWithProviders } from '@/utils/tests/render-with-providers'
import { RouteNotFoundPage } from './page'

describe('<RouteNotFoundPage />', () => {
  it('should render not-found message and go to home button', async () => {
    await renderWithProviders(<RouteNotFoundPage />, {
      initialLocation: '/not-found',
    })

    expect(screen.getByText('Page not found')).toBeInTheDocument()
    expect(screen.getByText('The page you tried to access does not exist or has been moved.')).toBeInTheDocument()
    expect(screen.getByText('Go to home')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Go to home' })).toHaveAttribute('href', '/trips')
  })
})

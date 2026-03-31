import { screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { RefreshService } from '@/services/auth'
import { renderWithProviders } from '@/utils/tests/render-with-providers'
import { useAuthCallbackPageModel } from './page-model'
import { AuthCallbackPageView } from './page-view'

describe('<AuthCallbackPage />', () => {
  const refreshServiceMock = vi.fn<RefreshService>()

  beforeEach(() => {
    refreshServiceMock.mockClear()

    refreshServiceMock.mockResolvedValue({
      accessToken: 'token',
      userSummary: {
        id: 'user-1',
        name: 'Ez',
        avatar: {
          url: '',
          initials: 'E',
          color: '#000',
        },
        language: 'enUS',
      },
    })
  })

  const ComponentToRender = () => {
    const props = useAuthCallbackPageModel({
      refreshService: refreshServiceMock,
    })

    return <AuthCallbackPageView {...props} />
  }

  it('should finish sign-in and navigate to trips by default', async () => {
    await renderWithProviders(<ComponentToRender />, {
      initialLocation: '/',
    })

    expect(screen.getByTestId('auth-callback-page')).toBeInTheDocument()

    expect(screen.getByTestId('location-path')).toHaveTextContent('/trips')
  })

  it('should preserve redirectTo after finishing sign-in', async () => {
    await renderWithProviders(<ComponentToRender />, {
      initialLocation: '/auth/callback?redirectTo=%2Finvitation%2Fabc',
    })

    expect(screen.getByTestId('location-path')).toHaveTextContent('/invitation/abc')
  })
})

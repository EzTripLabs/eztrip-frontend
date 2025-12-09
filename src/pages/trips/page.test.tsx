import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { LogoutService } from '@/services/auth'
import type { GetTripsService } from '@/services/trips'
import type { User } from '@/types/user-types'
import { renderWithProviders } from '@/utils/tests/render-with-providers'
import { useTripsPageModel } from './page-model'
import { TripsPageView } from './page-view'

describe('<TripsPage />', () => {
  const userMock: User = {
    id: '1',
    name: 'John Doe',
    active: true,
    avatarPath: '',
    avatarColor: '',
    createdAt: new Date(),
    updatedAt: new Date(),
  }
  const getTripsServiceMock = vi.fn<GetTripsService>()
  const logoutServiceMock = vi.fn<LogoutService>()
  const clearAuthStateMock = vi.fn()

  beforeEach(() => {
    getTripsServiceMock.mockClear()
    getTripsServiceMock.mockImplementation(async () => [])

    logoutServiceMock.mockClear()

    clearAuthStateMock.mockClear()
  })

  const ComponentToRender = () => {
    const props = useTripsPageModel({
      user: userMock,
      getTripsService: getTripsServiceMock,
      logoutService: logoutServiceMock,
      clearAuthState: clearAuthStateMock,
    })

    return <TripsPageView {...props} />
  }

  it('should display an empty state when no trips have been created', async () => {
    await renderWithProviders(<ComponentToRender />, {
      initialLocation: '/trips',
    })

    expect(screen.getByTestId('trips-empty-state')).toBeInTheDocument()
    expect(screen.getByTestId('plan-trip-button')).toBeInTheDocument()
  })

  it('should navigate to create trip page when clicking sign up link', async () => {
    await renderWithProviders(<ComponentToRender />, {
      initialLocation: '/trips',
    })

    const planTripButton = screen.getByTestId('plan-trip-button')

    await userEvent.click(planTripButton)

    expect(screen.getByTestId('location-path')).toHaveTextContent('/create-trip')
  })

  it('should open user settings and render itens correctly when clicking on the avatar', async () => {
    await renderWithProviders(<ComponentToRender />, {
      initialLocation: '/trips',
    })

    expect(screen.queryByTestId('user-settings-container')).not.toBeInTheDocument()

    const userAvatar = screen.getByTestId('user-avatar')

    await userEvent.click(userAvatar)

    expect(screen.getByTestId('user-settings-container')).toBeInTheDocument()

    expect(screen.getByTestId('user-settings-avatar')).toBeInTheDocument()
    expect(screen.getByTestId('user-settings-name')).toHaveTextContent(userMock.name)
  })

  it('should logout user and redirect to login when clicking on the sign-out button of user settings', async () => {
    await renderWithProviders(<ComponentToRender />, {
      initialLocation: '/trips',
    })

    await userEvent.click(screen.getByTestId('user-avatar'))

    expect(screen.getByTestId('user-settings-container')).toBeInTheDocument()

    await userEvent.click(screen.getByTestId('user-settings-logout-button'))

    expect(logoutServiceMock).toHaveBeenCalledOnce()
    expect(clearAuthStateMock).toHaveBeenCalledOnce()

    expect(screen.getByTestId('location-path')).toHaveTextContent('/login')
  })
})

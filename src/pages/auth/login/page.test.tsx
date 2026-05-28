import { useLocation } from '@tanstack/react-router'
import { screen, waitFor } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { AxiosError } from 'axios'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { LoginService, RedirectToGoogleSignInService } from '@/services/auth'
import { renderWithProviders } from '../../../utils/tests/render-with-providers'
import { useLoginPageModel } from './page-model'
import { LoginPageView } from './page-view'

const fakeLoginServiceResponse = {
  accessToken: 'fake-token',
  userSummary: {
    id: 'aaa23-dsfsk3-df9s02',
    name: 'test',
    avatar: {
      url: '',
      initials: '',
      color: '',
    },
    language: '',
  },
}

const LocationDisplay = () => {
  const location = useLocation()

  return <div data-testid="location-path">{location.href}</div>
}

describe('<LoginPage />', () => {
  const loginServiceMock = vi.fn<LoginService>()
  const redirectToGoogleSignInServiceMock = vi.fn<RedirectToGoogleSignInService>()

  beforeEach(() => {
    loginServiceMock.mockClear()
    redirectToGoogleSignInServiceMock.mockClear()
  })

  const ComponentToRender = () => {
    const props = useLoginPageModel({
      loginService: loginServiceMock,
      redirectToGoogleSignInService: redirectToGoogleSignInServiceMock,
    })

    return <LoginPageView {...props} />
  }

  const setup = (options?: { initialLocation?: string }) =>
    renderWithProviders(<ComponentToRender />, {
      initialLocation: options?.initialLocation ?? '/login',
      mockRouteTree: {
        id: 'public',
        children: [
          { path: '/login', renderChildren: true },
          { path: '/register', component: () => <LocationDisplay /> },
          { path: '/forgot-password', component: () => <LocationDisplay /> },
          { path: '/verify-email', component: () => <LocationDisplay /> },
          { path: '/trips', component: () => <LocationDisplay /> },
        ],
      },
    })

  it('should render all required form elements', async () => {
    await setup()

    expect(await screen.findByTestId('login-form')).toBeInTheDocument()
    expect(screen.getByTestId('email-input')).toBeInTheDocument()
    expect(screen.getByTestId('password-input')).toBeInTheDocument()
    expect(screen.getByTestId('submit-button')).toBeInTheDocument()
    expect(screen.getByTestId('register-link')).toBeInTheDocument()
    expect(screen.getByTestId('forgot-password-link')).toBeInTheDocument()
    expect(screen.getByTestId('google-sign-in-button')).toBeInTheDocument()
  })

  it('should show validation errors when submitting empty form', async () => {
    await setup()

    await userEvent.click(await screen.findByTestId('submit-button'))

    expect(screen.getByTestId('email-error')).toHaveTextContent('Invalid email')
  })

  it('should show error when email is invalid', async () => {
    await setup()

    await userEvent.type(await screen.findByTestId('email-input'), 'invalid-email@domain')
    await userEvent.click(screen.getByTestId('submit-button'))

    expect(screen.getByTestId('email-error')).toHaveTextContent('Invalid email')
  })

  it('should call login service when form is valid', async () => {
    loginServiceMock.mockImplementation(async () => fakeLoginServiceResponse)

    const validEmail = 'test@example.com'
    const validPassword = 'Test@123!'

    await setup()

    await userEvent.type(await screen.findByTestId('email-input'), validEmail)
    await userEvent.type(screen.getByTestId('password-input'), validPassword)
    await userEvent.click(screen.getByTestId('submit-button'))

    expect(loginServiceMock).toHaveBeenCalledWith(
      {
        email: validEmail,
        password: validPassword,
      },
      expect.anything(),
    )
  })

  it('should navigate to register page when clicking sign up link', async () => {
    await setup()

    await userEvent.click(await screen.findByTestId('register-link'))

    expect(await screen.findByTestId('location-path')).toHaveTextContent('/register')
  })

  it('should navigate to forgot password page when clicking forgot password link', async () => {
    await setup()

    await userEvent.click(await screen.findByTestId('forgot-password-link'))

    expect(await screen.findByTestId('location-path')).toHaveTextContent('/forgot-password')
  })

  it('should navigate to trips page after successful login', async () => {
    loginServiceMock.mockImplementation(async () => fakeLoginServiceResponse)

    await setup()

    await userEvent.type(await screen.findByTestId('email-input'), 'test@example.com')
    await userEvent.type(screen.getByTestId('password-input'), 'Test@123!')
    await userEvent.click(screen.getByTestId('submit-button'))

    expect(await screen.findByTestId('location-path')).toHaveTextContent('/trips')
  })

  it('should redirect user to google sign-in flow', async () => {
    await setup({ initialLocation: '/login?redirectTo=%2Finvitation%2Fabc' })

    await userEvent.click(await screen.findByTestId('google-sign-in-button'))

    expect(redirectToGoogleSignInServiceMock).toHaveBeenCalledWith('/invitation/abc')
  })

  it('should navigate to verify email page when backend returns email not verified', async () => {
    loginServiceMock.mockRejectedValue(
      new AxiosError('Request failed', '400', undefined, undefined, {
        data: {
          errorMessages: [{ message: 'Email not verified' }],
        },
        status: 400,
        statusText: 'Bad Request',
        headers: {},
        config: { headers: {} } as never,
      }),
    )

    await setup()

    await userEvent.type(await screen.findByTestId('email-input'), 'test@example.com')
    await userEvent.type(screen.getByTestId('password-input'), 'Test@123!')
    await userEvent.click(screen.getByTestId('submit-button'))

    await waitFor(() => {
      expect(screen.getByTestId('location-path')).toHaveTextContent('/verify-email')
    })
  })

  it('should display error message from url and then clear it from search params', async () => {
    await setup({ initialLocation: '/login?error=Some+error+message' })

    expect(await screen.findByText('Some error message')).toBeInTheDocument()

    await waitFor(() => {
      expect(screen.getByTestId('location-path')).not.toHaveTextContent(/error=/)
    })
  })
})

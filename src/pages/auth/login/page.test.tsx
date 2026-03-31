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

  it('should render all required form elements', async () => {
    await renderWithProviders(<ComponentToRender />, {
      initialLocation: '/login',
    })

    expect(screen.getByTestId('login-form')).toBeInTheDocument()
    expect(screen.getByTestId('email-input')).toBeInTheDocument()
    expect(screen.getByTestId('password-input')).toBeInTheDocument()
    expect(screen.getByTestId('submit-button')).toBeInTheDocument()
    expect(screen.getByTestId('register-link')).toBeInTheDocument()
    expect(screen.getByTestId('forgot-password-link')).toBeInTheDocument()
    expect(screen.getByTestId('google-sign-in-button')).toBeInTheDocument()
  })

  it('should show validation errors when submitting empty form', async () => {
    await renderWithProviders(<ComponentToRender />, {
      initialLocation: '/login',
    })

    await userEvent.click(screen.getByTestId('submit-button'))

    expect(screen.getByTestId('email-error')).toHaveTextContent('Invalid email')
  })

  it('should show error when email is invalid', async () => {
    await renderWithProviders(<ComponentToRender />, {
      initialLocation: '/login',
    })

    await userEvent.type(screen.getByTestId('email-input'), 'invalid-email@domain')
    await userEvent.click(screen.getByTestId('submit-button'))

    expect(screen.getByTestId('email-error')).toHaveTextContent('Invalid email')
  })

  it('should call login service when form is valid', async () => {
    loginServiceMock.mockImplementation(async () => fakeLoginServiceResponse)

    const validEmail = 'test@example.com'
    const validPassword = 'Test@123!'

    await renderWithProviders(<ComponentToRender />, {
      initialLocation: '/login',
    })

    await userEvent.type(screen.getByTestId('email-input'), validEmail)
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
    await renderWithProviders(<ComponentToRender />, {
      initialLocation: '/login',
    })

    await userEvent.click(screen.getByTestId('register-link'))

    expect(screen.getByTestId('location-path')).toHaveTextContent('/register')
  })

  it('should navigate to forgot password page when clicking forgot password link', async () => {
    await renderWithProviders(<ComponentToRender />, {
      initialLocation: '/login',
    })

    await userEvent.click(screen.getByTestId('forgot-password-link'))

    expect(screen.getByTestId('location-path')).toHaveTextContent('/forgot-password')
  })

  it('should navigate to trips page after successful login', async () => {
    loginServiceMock.mockImplementation(async () => fakeLoginServiceResponse)

    await renderWithProviders(<ComponentToRender />, {
      initialLocation: '/login',
    })

    await userEvent.type(screen.getByTestId('email-input'), 'test@example.com')
    await userEvent.type(screen.getByTestId('password-input'), 'Test@123!')
    await userEvent.click(screen.getByTestId('submit-button'))

    expect(screen.getByTestId('location-path')).toHaveTextContent('/trips')
  })

  it('should redirect user to google sign-in flow', async () => {
    await renderWithProviders(<ComponentToRender />, {
      initialLocation: '/login?redirectTo=%2Finvitation%2Fabc',
    })

    await userEvent.click(screen.getByTestId('google-sign-in-button'))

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

    await renderWithProviders(<ComponentToRender />, {
      initialLocation: '/login',
    })

    await userEvent.type(screen.getByTestId('email-input'), 'test@example.com')
    await userEvent.type(screen.getByTestId('password-input'), 'Test@123!')
    await userEvent.click(screen.getByTestId('submit-button'))

    await waitFor(() => {
      expect(screen.getByTestId('location-path')).toHaveTextContent('/verify-email')
    })
  })
})

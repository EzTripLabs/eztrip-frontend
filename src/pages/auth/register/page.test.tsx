import { screen } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { RedirectToGoogleSignInService, RegisterService } from '@/services/auth'
import { renderWithProviders } from '../../../utils/tests/render-with-providers'
import { useRegisterPageModel } from './page-model'
import { RegisterPageView } from './page-view'

describe('<RegisterPage />', () => {
  const registerServiceMock = vi.fn<RegisterService>()
  const redirectToGoogleSignInServiceMock = vi.fn<RedirectToGoogleSignInService>()

  beforeEach(() => {
    registerServiceMock.mockClear()
  })

  const ComponentToRender = () => {
    const props = useRegisterPageModel({
      registerService: registerServiceMock,
      redirectToGoogleSignInService: redirectToGoogleSignInServiceMock,
    })

    return <RegisterPageView {...props} />
  }

  it('should render all required form elements', async () => {
    await renderWithProviders(<ComponentToRender />, {
      initialLocation: '/register',
    })

    expect(screen.getByTestId('register-form')).toBeInTheDocument()
    expect(screen.getByTestId('name-input')).toBeInTheDocument()
    expect(screen.getByTestId('email-input')).toBeInTheDocument()
    expect(screen.getByTestId('password-input')).toBeInTheDocument()
    expect(screen.getByTestId('confirm-password-input')).toBeInTheDocument()
    expect(screen.getByTestId('submit-button')).toBeInTheDocument()
    expect(screen.getByTestId('login-link')).toBeInTheDocument()
    expect(screen.getByTestId('google-sign-in-button')).toBeInTheDocument()
  })

  it('should show validation errors when submitting empty form', async () => {
    await renderWithProviders(<ComponentToRender />, {
      initialLocation: '/register',
    })

    await userEvent.click(screen.getByTestId('agree-privacy-and-terms-checkbox'))
    await userEvent.click(screen.getByTestId('submit-button'))

    expect(screen.getByTestId('name-error')).toBeInTheDocument()
    expect(screen.getByTestId('email-error')).toBeInTheDocument()
    expect(screen.getByTestId('password-error')).toBeInTheDocument()
  })

  it('should show error when email is invalid', async () => {
    await renderWithProviders(<ComponentToRender />, {
      initialLocation: '/register',
    })

    await userEvent.type(screen.getByTestId('email-input'), 'invalid-email@domain')
    await userEvent.click(screen.getByTestId('agree-privacy-and-terms-checkbox'))
    await userEvent.click(screen.getByTestId('submit-button'))

    expect(screen.getByTestId('email-error')).toBeInTheDocument()
  })

  it('should show error when password is weak', async () => {
    await renderWithProviders(<ComponentToRender />, {
      initialLocation: '/register',
    })

    await userEvent.type(screen.getByTestId('email-input'), 'valid@email.com')
    await userEvent.type(screen.getByTestId('password-input'), 'weak')
    await userEvent.click(screen.getByTestId('agree-privacy-and-terms-checkbox'))
    await userEvent.click(screen.getByTestId('submit-button'))

    expect(screen.getByTestId('password-error')).toBeInTheDocument()
  })

  it('should show error when password and confirm password are different', async () => {
    await renderWithProviders(<ComponentToRender />, {
      initialLocation: '/register',
    })

    await userEvent.type(screen.getByTestId('email-input'), 'valid@email.com')
    await userEvent.type(screen.getByTestId('password-input'), 'Test@123!')
    await userEvent.type(screen.getByTestId('confirm-password-input'), 'Test@987!')
    await userEvent.click(screen.getByTestId('agree-privacy-and-terms-checkbox'))
    await userEvent.click(screen.getByTestId('submit-button'))

    expect(screen.getByTestId('confirm-password-error')).toBeInTheDocument()
  })

  it('should call register service when form is valid', async () => {
    const validName = 'John Doe'
    const validEmail = 'test@example.com'
    const validPassword = 'Test@123!'

    await renderWithProviders(<ComponentToRender />, {
      initialLocation: '/register',
    })

    await userEvent.type(screen.getByTestId('name-input'), validName)
    await userEvent.type(screen.getByTestId('email-input'), validEmail)
    await userEvent.type(screen.getByTestId('password-input'), validPassword)
    await userEvent.type(screen.getByTestId('confirm-password-input'), validPassword)
    await userEvent.click(screen.getByTestId('agree-privacy-and-terms-checkbox'))

    await userEvent.click(screen.getByTestId('submit-button'))

    expect(registerServiceMock).toHaveBeenCalledWith(
      {
        name: validName,
        email: validEmail,
        password: validPassword,
      },
      expect.anything(),
    )
  })

  it('should navigate to login page when clicking sign in link', async () => {
    await renderWithProviders(<ComponentToRender />, {
      initialLocation: '/register',
    })

    const loginLink = screen.getByTestId('login-link')
    expect(loginLink).toHaveAttribute('href', '/login')

    await userEvent.click(loginLink)

    expect(screen.getByTestId('location-path')).toHaveTextContent('/login')
  })

  it('should navigate to verify email page after successful register', async () => {
    await renderWithProviders(<ComponentToRender />, {
      initialLocation: '/register',
    })

    await userEvent.type(screen.getByTestId('name-input'), 'John Doe')
    await userEvent.type(screen.getByTestId('email-input'), 'test@example.com')
    await userEvent.type(screen.getByTestId('password-input'), 'Test@123!')
    await userEvent.type(screen.getByTestId('confirm-password-input'), 'Test@123!')
    await userEvent.click(screen.getByTestId('agree-privacy-and-terms-checkbox'))
    await userEvent.click(screen.getByTestId('submit-button'))

    expect(screen.getByTestId('location-path')).toHaveTextContent('/verify-email')
  })

  it('should call register service passing the redirect param correctly when redirectTo search param is present in url', async () => {
    const validName = 'John Doe'
    const validEmail = 'test@example.com'
    const validPassword = 'Test@123!'
    const redirectTo = '/invitation/7e9Oth8XR4cPP5M1cFQC5'

    await renderWithProviders(<ComponentToRender />, {
      initialLocation: `/register?redirectTo=${redirectTo}`,
    })

    await userEvent.type(screen.getByTestId('name-input'), validName)
    await userEvent.type(screen.getByTestId('email-input'), validEmail)
    await userEvent.type(screen.getByTestId('password-input'), validPassword)
    await userEvent.type(screen.getByTestId('confirm-password-input'), validPassword)
    await userEvent.click(screen.getByTestId('agree-privacy-and-terms-checkbox'))

    await userEvent.click(screen.getByTestId('submit-button'))

    expect(registerServiceMock).toHaveBeenCalledWith(
      {
        name: validName,
        email: validEmail,
        password: validPassword,
        afterVerifyEmailRedirectToPath: redirectTo,
      },
      expect.anything(),
    )
  })

  it('should redirect user to google sign-in flow', async () => {
    await renderWithProviders(<ComponentToRender />, {
      initialLocation: '/register?redirectTo=%2Finvitation%2Fabc',
    })

    await userEvent.click(screen.getByTestId('google-sign-in-button'))

    expect(redirectToGoogleSignInServiceMock).toHaveBeenCalledWith('/invitation/abc')
  })
})

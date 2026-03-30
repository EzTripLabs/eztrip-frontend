import { screen, waitFor } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { ConfirmEmailService, ResendVerificationEmailService } from '@/services/auth'
import { renderWithProviders } from '../../../utils/tests/render-with-providers'
import { useVerifyEmailPageModel } from './page-model'
import { VerifyEmailPageView } from './page-view'

const { toastSuccessMock, toastErrorMock } = vi.hoisted(() => ({
  toastSuccessMock: vi.fn(),
  toastErrorMock: vi.fn(),
}))

vi.mock('sonner', () => ({
  toast: {
    success: toastSuccessMock,
    error: toastErrorMock,
  },
}))

const createDeferred = <T,>() => {
  let resolve!: (value: T | PromiseLike<T>) => void
  let reject!: (reason?: unknown) => void

  const promise = new Promise<T>((res, rej) => {
    resolve = res
    reject = rej
  })

  return { promise, resolve, reject }
}

describe('<VerifyEmailPage />', () => {
  const confirmEmailServiceMock = vi.fn<ConfirmEmailService>()
  const resendVerificationEmailServiceMock = vi.fn<ResendVerificationEmailService>()

  beforeEach(() => {
    confirmEmailServiceMock.mockReset()
    resendVerificationEmailServiceMock.mockReset()
    toastSuccessMock.mockReset()
  })

  const ComponentToRender = () => {
    const props = useVerifyEmailPageModel({
      confirmEmailService: confirmEmailServiceMock,
      resendVerificationEmailService: resendVerificationEmailServiceMock,
    })

    return <VerifyEmailPageView {...props} />
  }

  it('should render resend flow when token is not present', async () => {
    await renderWithProviders(<ComponentToRender />, {
      initialLocation: '/verify-email?email=test@example.com',
    })

    expect(screen.getByTestId('verify-email-title')).toHaveTextContent('Request a new verification email')
    expect(screen.getByTestId('resend-button')).toBeInTheDocument()
    expect(screen.getByTestId('back-to-login-link')).toBeInTheDocument()
    expect(confirmEmailServiceMock).not.toHaveBeenCalled()
  })

  it('should call confirm email service automatically when token is present', async () => {
    confirmEmailServiceMock.mockResolvedValue(undefined)

    await renderWithProviders(<ComponentToRender />, {
      initialLocation: '/verify-email?token=abc123',
    })

    await waitFor(() => {
      expect(confirmEmailServiceMock).toHaveBeenCalledWith({ token: 'abc123' }, expect.anything())
    })
  })

  it('should render confirming state while email confirmation is pending', async () => {
    const deferredConfirmation = createDeferred<void>()
    confirmEmailServiceMock.mockReturnValue(deferredConfirmation.promise)

    await renderWithProviders(<ComponentToRender />, {
      initialLocation: '/verify-email?token=abc123',
    })

    await waitFor(() => {
      expect(screen.getByTestId('verify-email-title')).toHaveTextContent('Confirming your email')
    })
    expect(screen.getByTestId('verify-email-description')).toHaveTextContent('We are confirming your email...')
    expect(screen.queryByTestId('resend-button')).not.toBeInTheDocument()

    deferredConfirmation.resolve()
    await waitFor(() => {
      expect(toastSuccessMock).toHaveBeenCalledWith('Your email has been verified successfully')
    })
  })

  it('should navigate to login after successful email confirmation', async () => {
    confirmEmailServiceMock.mockResolvedValue(undefined)

    await renderWithProviders(<ComponentToRender />, {
      initialLocation: '/verify-email?token=abc123',
    })

    await waitFor(() => {
      expect(screen.getByTestId('location-path')).toHaveTextContent('/login')
    })

    expect(toastSuccessMock).toHaveBeenCalledWith('Your email has been verified successfully')
  })

  it('should render resend flow when confirmation token is invalid or expired', async () => {
    confirmEmailServiceMock.mockRejectedValue(new Error('invalid token'))

    await renderWithProviders(<ComponentToRender />, {
      initialLocation: '/verify-email?token=abc123&email=test@example.com',
    })

    await waitFor(() => {
      expect(screen.getByTestId('verify-email-description')).toHaveTextContent('Invalid or expired verification token')
    })

    expect(screen.getByTestId('resend-button')).toBeInTheDocument()
    expect(screen.getByTestId('back-to-login-link')).toBeInTheDocument()
  })

  it('should call resend verification email service with the current email', async () => {
    resendVerificationEmailServiceMock.mockResolvedValue(undefined)

    await renderWithProviders(<ComponentToRender />, {
      initialLocation: '/verify-email?email=test@example.com',
    })

    await userEvent.click(screen.getByTestId('resend-button'))

    await waitFor(() => {
      expect(resendVerificationEmailServiceMock).toHaveBeenCalledWith({ email: 'test@example.com' }, expect.anything())
    })
  })

  it('should disable resend button while resend request is pending', async () => {
    const deferredResend = createDeferred<void>()
    resendVerificationEmailServiceMock.mockReturnValue(deferredResend.promise)

    await renderWithProviders(<ComponentToRender />, {
      initialLocation: '/verify-email?email=test@example.com',
    })

    await userEvent.click(screen.getByTestId('resend-button'))

    expect(screen.getByTestId('resend-button')).toBeDisabled()

    deferredResend.resolve()
    await waitFor(() => {
      expect(toastSuccessMock).toHaveBeenCalledWith('Verification email sent')
    })
  })

  it('should render success state after resending the verification email', async () => {
    resendVerificationEmailServiceMock.mockResolvedValue(undefined)

    await renderWithProviders(<ComponentToRender />, {
      initialLocation: '/verify-email?email=test@example.com&redirectTo=%2Ftrips',
    })

    await userEvent.click(screen.getByTestId('resend-button'))

    await waitFor(() => {
      expect(screen.getByTestId('verify-email-title')).toHaveTextContent(
        'We sent a verification link to test@example.com',
      )
    })

    expect(screen.getByTestId('verify-email-description')).toHaveTextContent(
      'Open your inbox and click the confirmation link to activate your account',
    )
    expect(screen.queryByTestId('resend-button')).not.toBeInTheDocument()
    expect(screen.getByTestId('location-path')).toHaveTextContent('/verify-email')
    expect(toastSuccessMock).toHaveBeenCalledWith('Verification email sent')
  })

  it('should navigate to login when clicking back to login link', async () => {
    await renderWithProviders(<ComponentToRender />, {
      initialLocation: '/verify-email?email=test@example.com',
    })

    await userEvent.click(screen.getByTestId('back-to-login-link'))

    expect(screen.getByTestId('location-path')).toHaveTextContent('/login')
  })

  it('should navigate to login passing the redirect param correctly when redirectTo search param is present in url', async () => {
    confirmEmailServiceMock.mockResolvedValue(undefined)
    const redirectTo = '/invitation/7e9Oth8XR4cPP5M1cFQC5'
    const encodedRedirectTo = encodeURIComponent(redirectTo)

    await renderWithProviders(<ComponentToRender />, {
      initialLocation: `/verify-email?token=abc123&redirectTo=${redirectTo}`,
    })

    await waitFor(() => {
      expect(screen.getByTestId('location-path')).toHaveTextContent(`/login?redirectTo=${encodedRedirectTo}`)
    })
  })
})

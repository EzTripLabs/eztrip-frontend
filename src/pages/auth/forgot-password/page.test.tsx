import { screen, waitFor } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { ForgotPasswordService } from '@/services/auth'
import { renderWithProviders } from '../../../utils/tests/render-with-providers'
import { useForgotPasswordPageModel } from './page-model'
import { ForgotPasswordPageView } from './page-view'

describe('<ForgotPasswordPage />', () => {
  const forgotPasswordServiceMock = vi.fn<ForgotPasswordService>()

  beforeEach(() => {
    forgotPasswordServiceMock.mockClear()
  })

  const ComponentToRender = () => {
    const props = useForgotPasswordPageModel({ forgotPasswordService: forgotPasswordServiceMock })
    return <ForgotPasswordPageView {...props} />
  }

  it('should render all required form elements', async () => {
    await renderWithProviders(<ComponentToRender />, { initialLocation: '/forgot-password' })

    expect(screen.getByTestId('forgot-password-form')).toBeInTheDocument()
    expect(screen.getByTestId('email-input')).toBeInTheDocument()
    expect(screen.getByTestId('submit-button')).toBeInTheDocument()
    expect(screen.getByTestId('back-to-login-link')).toBeInTheDocument()
  })

  it('should validate email before submitting', async () => {
    await renderWithProviders(<ComponentToRender />, { initialLocation: '/forgot-password' })

    await userEvent.click(screen.getByTestId('submit-button'))

    expect(screen.getByTestId('email-error')).toHaveTextContent('Invalid email')
  })

  it('should call forgot password service with valid email', async () => {
    await renderWithProviders(<ComponentToRender />, { initialLocation: '/forgot-password' })

    await userEvent.type(screen.getByTestId('email-input'), 'test@example.com')
    await userEvent.click(screen.getByTestId('submit-button'))

    await waitFor(() => {
      expect(forgotPasswordServiceMock).toHaveBeenCalledWith({ email: 'test@example.com' }, expect.anything())
    })
  })

  it('should show countdown on submit button after successful submission', async () => {
    forgotPasswordServiceMock.mockResolvedValue(undefined)

    await renderWithProviders(<ComponentToRender />, { initialLocation: '/forgot-password' })

    await userEvent.type(screen.getByTestId('email-input'), 'test@example.com')
    await userEvent.click(screen.getByTestId('submit-button'))

    await waitFor(() => {
      expect(screen.getByTestId('submit-button')).toBeDisabled()
    })

    expect(screen.getByTestId('submit-button')).toHaveTextContent('Send reset link')
    expect(screen.getByTestId('submit-button')).toHaveTextContent('60s')
  })
})

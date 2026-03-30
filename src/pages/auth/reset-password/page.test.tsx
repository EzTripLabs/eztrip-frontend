import { screen, waitFor } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { ResetPasswordService } from '@/services/auth'
import { renderWithProviders } from '../../../utils/tests/render-with-providers'
import { useResetPasswordPageModel } from './page-model'
import { ResetPasswordPageView } from './page-view'

describe('<ResetPasswordPage />', () => {
  const resetPasswordServiceMock = vi.fn<ResetPasswordService>()

  beforeEach(() => {
    resetPasswordServiceMock.mockClear()
  })

  const ComponentToRender = () => {
    const props = useResetPasswordPageModel({ resetPasswordService: resetPasswordServiceMock })
    return <ResetPasswordPageView {...props} />
  }

  it('should render invalid state when token is missing', async () => {
    await renderWithProviders(<ComponentToRender />, { initialLocation: '/reset-password' })

    expect(screen.queryByTestId('password-input')).not.toBeInTheDocument()
    expect(screen.queryByTestId('confirm-password-input')).not.toBeInTheDocument()
    expect(screen.queryByTestId('submit-button')).not.toBeInTheDocument()
  })

  it('should validate password confirmation', async () => {
    await renderWithProviders(<ComponentToRender />, { initialLocation: '/reset-password?token=abc123' })

    await userEvent.type(screen.getByTestId('password-input'), 'Test@123!')
    await userEvent.type(screen.getByTestId('confirm-password-input'), 'Other@123!')
    await userEvent.click(screen.getByTestId('submit-button'))

    expect(screen.getByTestId('confirm-password-error')).toBeInTheDocument()
  })

  it('should call reset password service with token and password', async () => {
    await renderWithProviders(<ComponentToRender />, { initialLocation: '/reset-password?token=abc123' })

    await userEvent.type(screen.getByTestId('password-input'), 'Test@123!')
    await userEvent.type(screen.getByTestId('confirm-password-input'), 'Test@123!')
    await userEvent.click(screen.getByTestId('submit-button'))

    await waitFor(() => {
      expect(resetPasswordServiceMock).toHaveBeenCalledWith(
        { token: 'abc123', newPassword: 'Test@123!' },
        expect.anything(),
      )
    })
  })
})

import { screen, waitFor } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { renderWithProviders } from '../../utils/tests/render-with-providers'
import { useErrorHandler } from './use-error-handler'

const { toastErrorMock } = vi.hoisted(() => ({
  toastErrorMock: vi.fn(),
}))

vi.mock('sonner', () => ({
  toast: {
    error: toastErrorMock,
  },
}))

const createErrorEvent = (status: number, data?: unknown) => {
  const error = new Error('Request failed') as Error & {
    isAxiosError: boolean
    response: { status: number; data: unknown; headers: Record<string, string> }
  }
  error.isAxiosError = true
  error.response = { status, data, headers: {} }
  return error
}

describe('useErrorHandler - HTTP 429', () => {
  beforeEach(() => {
    toastErrorMock.mockClear()
  })

  const Test429 = ({ retryAfterSeconds }: { retryAfterSeconds: number }) => {
    const { errorHandler } = useErrorHandler()

    return (
      <button type="button" onClick={() => errorHandler(createErrorEvent(429, { retryAfterSeconds }))}>
        trigger
      </button>
    )
  }

  it('should show generic rate limit toast with retryAfterSeconds', async () => {
    await renderWithProviders(<Test429 retryAfterSeconds={60} />)

    await userEvent.click(screen.getByText('trigger'))

    await waitFor(() => {
      expect(toastErrorMock).toHaveBeenCalledWith('Too many requests. Please wait 60 seconds before trying again.', {
        id: 'Too many requests. Please wait 60 seconds before trying again.',
      })
    })
  })

  it('should display different retryAfterSeconds values', async () => {
    await renderWithProviders(<Test429 retryAfterSeconds={30} />)

    await userEvent.click(screen.getByText('trigger'))

    await waitFor(() => {
      expect(toastErrorMock).toHaveBeenCalledWith('Too many requests. Please wait 30 seconds before trying again.', {
        id: 'Too many requests. Please wait 30 seconds before trying again.',
      })
    })
  })
})

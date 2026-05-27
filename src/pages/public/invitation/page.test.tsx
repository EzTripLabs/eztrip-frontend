import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { AxiosError } from 'axios'
import { toast } from 'sonner'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { RequestAccessService, ValidateInvitationLinkService } from '@/services/invitation-links'
import type { UserSummary } from '@/types/user-types'
import { renderWithProviders } from '@/utils/tests/render-with-providers'
import { useInvitationPageModel } from './page-model'
import { InvitationPageView } from './page-view'

vi.mock('sonner', () => ({
  toast: { success: vi.fn(), info: vi.fn() },
}))

const countdownState = { secondsRemaining: 7 }

vi.mock('@/hooks/helpers/use-countdown', () => ({
  useCountdown: () => ({
    secondsRemaining: countdownState.secondsRemaining,
  }),
}))

describe('<InvitationPage />', () => {
  const validateMock = vi.fn<ValidateInvitationLinkService>()
  const requestMock = vi.fn<RequestAccessService>()

  const userMock: UserSummary = {
    id: 'user-1',
    name: 'John',
    avatar: { url: '', initials: 'J', color: '#000', updatedAt: '2026-01-01T00:00:00Z' },
    language: 'en',
  }

  const tripPreview = {
    trip: {
      name: 'Summer in Rome',
      destination: 'Rome, Italy',
      startAt: new Date('2026-07-01'),
      endAt: new Date('2026-07-10'),
    },
    participants: [
      { url: '', initials: 'A', color: '#111' },
      { url: '', initials: 'B', color: '#222' },
    ],
    isRequesterParticipant: false,
  }

  beforeEach(() => {
    vi.clearAllMocks()
    countdownState.secondsRemaining = 7
  })

  const mockRouteTree = {
    id: 'public',
    children: [
      { path: '/invitation/$token', renderChildren: true },
      { path: '/trips', component: () => <div data-testid="trips-page">Trips</div> },
      { path: '/', component: () => <div data-testid="home-page">Home</div> },
    ],
  }

  const ComponentToRenderLoggedIn = () => {
    const props = useInvitationPageModel({
      userSummary: userMock,
      validateInvitationLinkService: validateMock,
      requestAccessService: requestMock,
    })
    return <InvitationPageView {...props} />
  }

  const ComponentToRenderNotLoggedIn = () => {
    const props = useInvitationPageModel({
      userSummary: undefined,
      validateInvitationLinkService: validateMock,
      requestAccessService: requestMock,
    })
    return <InvitationPageView {...props} />
  }

  it('should show loading skeleton while fetching', async () => {
    validateMock.mockImplementationOnce(() => new Promise(() => {}))

    await renderWithProviders(<ComponentToRenderLoggedIn />, {
      initialLocation: '/invitation/token-123',
      mockRouteTree,
    })

    expect(screen.getByTestId('invitation-loading')).toBeInTheDocument()
  })

  it('should show expired link message when link is expired', async () => {
    const expiredError = new AxiosError('Request failed', undefined, undefined, undefined, {
      status: 400,
      data: { errorMessages: [{ message: 'The invitation link has expired.' }] },
    } as never)
    validateMock.mockRejectedValue(expiredError)

    await renderWithProviders(<ComponentToRenderLoggedIn />, {
      initialLocation: '/invitation/token-123',
      mockRouteTree,
    })

    expect(await screen.findByTestId('invitation-expired', {}, { timeout: 5000 })).toBeInTheDocument()
    expect(screen.getByText('The invitation link has expired')).toBeInTheDocument()
  })

  it('should show invitation not found when preview is null', async () => {
    validateMock.mockResolvedValueOnce(undefined as never)

    await renderWithProviders(<ComponentToRenderLoggedIn />, {
      initialLocation: '/invitation/token-123',
      mockRouteTree,
    })

    expect(await screen.findByTestId('invitation-not-found')).toBeInTheDocument()
    expect(screen.getByText('Invitation not found')).toBeInTheDocument()
  })

  it('should show trip preview and request access button when user is logged in', async () => {
    validateMock.mockResolvedValueOnce(tripPreview as never)

    await renderWithProviders(<ComponentToRenderLoggedIn />, {
      initialLocation: '/invitation/token-123',
      mockRouteTree,
    })

    expect(await screen.findByTestId('invitation-preview')).toBeInTheDocument()
    expect(screen.getByText('Summer in Rome')).toBeInTheDocument()
    expect(screen.getByText('Rome, Italy')).toBeInTheDocument()
    expect(screen.getByTestId('request-access-button')).toBeInTheDocument()
  })

  it('should show dialog with login and register when user is not logged in', async () => {
    validateMock.mockResolvedValueOnce(tripPreview as never)

    await renderWithProviders(<ComponentToRenderNotLoggedIn />, {
      initialLocation: '/invitation/token-123',
      mockRouteTree,
    })

    expect(await screen.findByTestId('invitation-preview')).toBeInTheDocument()

    const requestButton = screen.getByRole('button', { name: /Request access/i })
    expect(requestButton).toBeInTheDocument()

    await userEvent.click(requestButton)

    expect(screen.getByText("Don't have an account yet?")).toBeInTheDocument()
    expect(screen.getByText('Login')).toBeInTheDocument()
    expect(screen.getByText('Create an account')).toBeInTheDocument()
  })

  it('should call requestAccessService when request access button is clicked', async () => {
    validateMock.mockResolvedValueOnce(tripPreview as never)
    requestMock.mockResolvedValueOnce(undefined)

    await renderWithProviders(<ComponentToRenderLoggedIn />, {
      initialLocation: '/invitation/token-123',
      mockRouteTree,
    })

    await userEvent.click(await screen.findByTestId('request-access-button'))

    await waitFor(() => {
      expect(requestMock).toHaveBeenCalledOnce()
      expect(requestMock).toHaveBeenCalledWith({ token: 'token-123' }, expect.any(Object))
    })

    await waitFor(() => {
      expect(toast.success).toHaveBeenCalledWith(
        'Access requested successfully! You will be notified when there are updates.',
      )
      expect(screen.getByTestId('trips-page')).toBeInTheDocument()
    })
  })

  it('should redirect to home when user is already a participant', async () => {
    validateMock.mockResolvedValueOnce({ ...tripPreview, isRequesterParticipant: true } as never)

    await renderWithProviders(<ComponentToRenderLoggedIn />, {
      initialLocation: '/invitation/token-123',
      mockRouteTree,
    })

    await waitFor(() => {
      expect(screen.getByTestId('location-path')).toHaveTextContent('/')
    })
  })
})

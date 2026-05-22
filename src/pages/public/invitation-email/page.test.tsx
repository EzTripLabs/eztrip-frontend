import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import type { ValidateEmailInvitationResponse } from '@/services/email-invitations'
import { renderWithProviders } from '@/utils/tests/render-with-providers'
import type { useInvitationEmailPageModel } from './page-model'
import { InvitationEmailPageView } from './page-view'

type Props = ReturnType<typeof useInvitationEmailPageModel>

const validPreview: ValidateEmailInvitationResponse = {
  trip: {
    name: 'Trip to Paris',
    destination: 'Paris, France',
    startAt: new Date('2026-06-01'),
    endAt: new Date('2026-06-10'),
  },
  email: 'invited@example.com',
  isAccepted: false,
  isExpired: false,
}

const createProps = (overrides: Partial<Props> = {}): Props => ({
  preview: validPreview,
  isPreviewLoading: false,
  isInvitationExpired: false,
  isAlreadyAccepted: false,
  isUserLoggedIn: true,
  emailMatch: true,
  isAccepting: false,
  acceptInvitation: vi.fn(),
  navigateToLoginPage: vi.fn(),
  navigateToRegisterPage: vi.fn(),
  ...overrides,
})

const setup = async (props: Props) =>
  renderWithProviders(<InvitationEmailPageView {...props} />, {
    initialLocation: '/invitation/email/some-token',
  })

describe('<InvitationEmailPageView />', () => {
  it('renders the invitation details with trip info', async () => {
    await setup(createProps())

    expect(screen.getByText('Trip to Paris')).toBeInTheDocument()
    expect(screen.getByText('Paris, France')).toBeInTheDocument()
  })

  it('shows already accepted message when invitation is already accepted', async () => {
    await setup(createProps({ isAlreadyAccepted: true }))

    expect(screen.getByText("You're already part of this trip")).toBeInTheDocument()
  })

  it('renders accept button when user is logged in and email matches', async () => {
    const acceptInvitation = vi.fn()
    await setup(createProps({ acceptInvitation }))

    const button = screen.getByRole('button', { name: 'Accept invitation' })
    expect(button).toBeInTheDocument()

    await userEvent.click(button)
    expect(acceptInvitation).toHaveBeenCalled()
  })

  it('shows loading state on accept button while invitation is being accepted', async () => {
    await setup(createProps({ isAccepting: true }))

    expect(screen.getByText('Joining...')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Joining/ })).toBeDisabled()
  })

  it('shows email mismatch message when logged in but email does not match', async () => {
    await setup(createProps({ isUserLoggedIn: true, emailMatch: false }))

    expect(screen.getByText('This invitation was sent to a different email address.')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Accept invitation' })).not.toBeInTheDocument()
  })

  it('does not show accept button or mismatch message when already accepted', async () => {
    await setup(createProps({ isAlreadyAccepted: true, isUserLoggedIn: true, emailMatch: true }))

    expect(screen.getByText("You're already part of this trip")).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Accept invitation' })).not.toBeInTheDocument()
    expect(screen.queryByText('This invitation was sent to a different email address.')).not.toBeInTheDocument()
  })

  it('shows login/register dialog when user is not logged in', async () => {
    const navigateToLoginPage = vi.fn()
    const navigateToRegisterPage = vi.fn()
    await setup(createProps({ isUserLoggedIn: false, navigateToLoginPage, navigateToRegisterPage }))

    const acceptButton = screen.getByRole('button', { name: 'Accept invitation' })
    await userEvent.click(acceptButton)

    expect(screen.getByText("Don't have an account yet?")).toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: 'Login' }))
    expect(navigateToLoginPage).toHaveBeenCalled()

    await userEvent.click(screen.getByRole('button', { name: 'Create an account' }))
    expect(navigateToRegisterPage).toHaveBeenCalled()
  })
})

describe('InvitationPageLinkExpired', () => {
  it('renders expired message', async () => {
    await setup(createProps({ isInvitationExpired: true }))

    expect(screen.getByText('The invitation link has expired')).toBeInTheDocument()
  })
})

describe('InvitationPageNotFound', () => {
  it('renders not found message when preview is undefined and not loading', async () => {
    await setup(createProps({ preview: undefined }))

    expect(screen.getByText('Invitation not found')).toBeInTheDocument()
  })
})

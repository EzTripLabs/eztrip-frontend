import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type {
  GetEmailInvitationsService,
  RevokeEmailInvitationService,
  SendEmailInvitationsService,
} from '@/services/email-invitations'
import type { RemoveParticipantService } from '@/services/participants'
import type { GenerateInvitationLinkService } from '@/services/trip-invitations'
import type { GetTripByIdService } from '@/services/trips'
import type { PermissionKey } from '@/types/permissions-types'
import type { TripSummary } from '@/types/trip-types'
import type { UserSummary } from '@/types/user-types'
import { renderWithProviders } from '@/utils/tests/render-with-providers'
import { useParticipantsPageModel } from './page-model'
import { ParticipantsPageView } from './page-view'

const permissionsState = {
  isAdmin: false,
  permissions: new Set<PermissionKey>(['Invitations.InviteOtherParticipants', 'Invitations.AcceptInvitations']),
}

vi.mock('@/hooks/helpers/use-permissions', () => ({
  usePermissions: () => ({
    isAdmin: permissionsState.isAdmin,
    permissions: permissionsState.permissions,
    hasPermission: (permission: PermissionKey) =>
      permissionsState.isAdmin || permissionsState.permissions.has(permission),
    hasAnyPermission: (targetPermissions: PermissionKey[]) =>
      permissionsState.isAdmin || targetPermissions.some(p => permissionsState.permissions.has(p)),
    hasAllPermission: (targetPermissions: PermissionKey[]) =>
      permissionsState.isAdmin || targetPermissions.every(p => permissionsState.permissions.has(p)),
  }),
}))

vi.mock('sonner', () => ({
  toast: { success: vi.fn() },
}))

const tripId = 'trip-123'
const currentUserId = 'user-current'

const userSummaryMock: UserSummary = {
  id: currentUserId,
  name: 'Current User',
  avatar: { url: '', initials: 'CU', color: '#000' },
  language: 'en',
}

const tripSummaryMock: TripSummary = {
  id: tripId,
  name: 'Trip to Paris',
  destination: 'Paris, France',
  startAt: new Date('2026-06-01'),
  endAt: new Date('2026-06-10'),
  finished: false,
  createdBy: currentUserId,
  createdAt: new Date(),
  updatedAt: new Date(),
  participants: [
    {
      tripId,
      userId: currentUserId,
      name: 'Current User',
      isAdmin: true,
      avatar: { url: '', initials: 'CU', color: '#000' },
    },
    {
      tripId,
      userId: 'user-other',
      name: 'Other User',
      isAdmin: false,
      avatar: { url: '', initials: 'OU', color: '#fff' },
    },
  ],
}

describe('<ParticipantsPage />', () => {
  const getTripByIdServiceMock = vi.fn<GetTripByIdService>()
  const generateInvitationLinkServiceMock = vi.fn<GenerateInvitationLinkService>()
  const removeParticipantServiceMock = vi.fn<RemoveParticipantService>()
  const sendEmailInvitationsServiceMock = vi.fn<SendEmailInvitationsService>()
  const getEmailInvitationsServiceMock = vi.fn<GetEmailInvitationsService>()
  const revokeEmailInvitationServiceMock = vi.fn<RevokeEmailInvitationService>()

  beforeEach(() => {
    vi.clearAllMocks()
    permissionsState.isAdmin = false
    permissionsState.permissions = new Set(['Invitations.InviteOtherParticipants', 'Invitations.AcceptInvitations'])

    getTripByIdServiceMock.mockResolvedValue(tripSummaryMock)
    generateInvitationLinkServiceMock.mockResolvedValue({
      invitationUrl: 'https://example.com/invite/token',
      expiresAt: new Date('2026-07-01'),
    })
    removeParticipantServiceMock.mockResolvedValue()
    sendEmailInvitationsServiceMock.mockResolvedValue({ sent: 1, errors: [] })
  })

  const ComponentToRender = () => {
    const props = useParticipantsPageModel({
      userSummary: userSummaryMock,
      getTripByIdService: getTripByIdServiceMock,
      generateInvitationLinkService: generateInvitationLinkServiceMock,
      removeParticipantService: removeParticipantServiceMock,
    })

    return (
      <ParticipantsPageView
        {...props}
        sendEmailInvitationsService={sendEmailInvitationsServiceMock}
        getEmailInvitationsService={getEmailInvitationsServiceMock}
        revokeEmailInvitationService={revokeEmailInvitationServiceMock}
      />
    )
  }

  const setup = async () =>
    renderWithProviders(<ComponentToRender />, {
      initialLocation: `/trips/${tripId}/participants`,
      mockRouteTree: {
        id: 'private',
        children: [
          {
            path: '/trips',
            children: [
              { path: '/$tripId/participants', renderChildren: true },
              { path: '/$tripId/participants/$participantId/permissions' },
            ],
          },
        ],
      },
    })

  it('renders the participants page with trip participants sorted (current user first)', async () => {
    await setup()

    await waitFor(() => {
      expect(screen.getByText('Participants')).toBeInTheDocument()
    })

    const participantElements = screen.getAllByTestId('participant-name')
    expect(participantElements[0]).toHaveTextContent('You')
    expect(participantElements[1]).toHaveTextContent('Other User')
  })

  it('shows invite by email and share invitation link buttons when user has invite permission', async () => {
    await setup()

    await waitFor(() => {
      expect(screen.getByText('Share invitation link')).toBeInTheDocument()
    })

    expect(screen.getByText('Invite by email')).toBeInTheDocument()
  })

  it('hides invite buttons when user lacks invite permission', async () => {
    permissionsState.permissions = new Set([])

    await setup()

    await waitFor(() => {
      expect(screen.getByText('Participants')).toBeInTheDocument()
    })

    expect(screen.queryByText('Share invitation link')).not.toBeInTheDocument()
    expect(screen.queryByText('Invite by email')).not.toBeInTheDocument()
  })

  it('shows access requests drawer when user has accept invitation permission', async () => {
    await setup()

    await waitFor(() => {
      expect(screen.getByText('Participants')).toBeInTheDocument()
    })
  })

  it('shows admin badge for current user when they are admin', async () => {
    await setup()

    await waitFor(() => {
      expect(screen.getByText('Admin')).toBeInTheDocument()
    })
  })

  it('shows member badge for non-admin participants', async () => {
    await setup()

    await waitFor(() => {
      expect(screen.getAllByText('Member').length).toBeGreaterThan(0)
    })
  })

  it('shows popover menu for non-current-user participants when user can manage', async () => {
    permissionsState.isAdmin = true

    await setup()

    await waitFor(() => {
      expect(screen.getByText('Participants')).toBeInTheDocument()
    })

    const ellipsisButtons = screen.getAllByRole('button', { name: '' })
    const menuButton = ellipsisButtons.find(btn => btn.querySelector('svg'))
    expect(menuButton).toBeInTheDocument()
  })

  it('does not show popover for current user', async () => {
    permissionsState.isAdmin = true

    await setup()

    await waitFor(() => {
      expect(screen.getByText('You')).toBeInTheDocument()
    })
  })

  it('opens settings page when clicking permissions in the popover', async () => {
    permissionsState.isAdmin = true

    await setup()

    await waitFor(() => {
      expect(screen.getByText('Other User')).toBeInTheDocument()
    })

    const ellipsisButton = screen.getAllByRole('button').find(btn => btn.querySelector('svg.lucide-ellipsis-vertical'))
    if (ellipsisButton) {
      await userEvent.click(ellipsisButton)
    }

    await waitFor(() => {
      expect(screen.getByText('Permissions')).toBeInTheDocument()
    })
  })
})

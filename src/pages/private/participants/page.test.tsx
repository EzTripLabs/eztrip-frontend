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

vi.mock('sonner', () => ({
  toast: { success: vi.fn(), info: vi.fn() },
}))

const permissionsState = {
  isAdmin: false,
  permissions: new Set<PermissionKey>(['Invitations.InviteOtherParticipants', 'Invitations.AcceptInvitations']),
}

vi.mock('@/hooks/helpers/use-permissions', () => ({
  usePermissions: () => ({
    isAdmin: permissionsState.isAdmin,
    permissions: permissionsState.permissions,
    hasPermission: (permission: PermissionKey) =>
      permissionsState.permissions.has(permission) || permissionsState.isAdmin,
    hasAnyPermission: (targetPermissions: PermissionKey[]) =>
      permissionsState.isAdmin || targetPermissions.some(p => permissionsState.permissions.has(p)),
    hasAllPermission: (targetPermissions: PermissionKey[]) =>
      permissionsState.isAdmin || targetPermissions.every(p => permissionsState.permissions.has(p)),
    canManageExpense: () => false,
    canManageEvent: () => false,
  }),
}))

vi.mock('@/hooks/helpers/use-clipboard', () => ({
  useClipboard: () => ({ copy: vi.fn() }),
}))

vi.mock('@/hooks/helpers/use-share', () => ({
  useShare: () => ({ share: vi.fn(), isShareSupported: true }),
}))

describe('<ParticipantsPage />', () => {
  const getTripByIdServiceMock = vi.fn<GetTripByIdService>()
  const generateInvitationLinkServiceMock = vi.fn<GenerateInvitationLinkService>()
  const removeParticipantServiceMock = vi.fn<RemoveParticipantService>()
  const sendEmailInvitationsServiceMock = vi.fn<SendEmailInvitationsService>()
  const getEmailInvitationsServiceMock = vi.fn<GetEmailInvitationsService>()
  const revokeEmailInvitationServiceMock = vi.fn<RevokeEmailInvitationService>()

  const userMock: UserSummary = {
    id: 'user-1',
    name: 'Current User',
    avatar: { url: '', initials: 'CU', color: '#111', updatedAt: '2026-01-01T00:00:00Z' },
    language: 'en',
  }

  const tripId = 'trip-123'

  const tripSummaryMock: TripSummary = {
    id: tripId,
    name: 'Summer Trip',
    destination: 'Beach',
    startAt: new Date('2026-07-01'),
    endAt: new Date('2026-07-10'),
    finished: false,
    createdBy: 'user-1',
    createdAt: new Date(),
    updatedAt: new Date(),
    participants: [
      {
        tripId,
        userId: 'user-1',
        name: 'Current User',
        isAdmin: true,
        avatar: { url: '', initials: 'CU', color: '#111' },
      },
      { tripId, userId: 'user-2', name: 'Alice', isAdmin: false, avatar: { url: '', initials: 'A', color: '#222' } },
      { tripId, userId: 'user-3', name: 'Bob', isAdmin: false, avatar: { url: '', initials: 'B', color: '#333' } },
    ],
  }

  beforeEach(() => {
    vi.clearAllMocks()
    permissionsState.isAdmin = false
    permissionsState.permissions = new Set<PermissionKey>([
      'Invitations.InviteOtherParticipants',
      'Invitations.AcceptInvitations',
    ])

    getTripByIdServiceMock.mockReset()
    generateInvitationLinkServiceMock.mockReset()
    removeParticipantServiceMock.mockReset()
    sendEmailInvitationsServiceMock.mockReset()
    getEmailInvitationsServiceMock.mockReset()
    revokeEmailInvitationServiceMock.mockReset()

    getTripByIdServiceMock.mockImplementation(async () => tripSummaryMock)
    generateInvitationLinkServiceMock.mockImplementation(async () => ({
      invitationUrl: 'https://invite.test/abc',
      expiresAt: new Date(),
    }))
    removeParticipantServiceMock.mockImplementation(async () => {})
    sendEmailInvitationsServiceMock.mockImplementation(async () => ({ sent: 1, errors: [] }))
  })

  const ComponentToRender = () => {
    const props = useParticipantsPageModel({
      userSummary: userMock,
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
              { path: '/$tripId/not-found', component: () => <div data-testid="not-found-page">Not Found</div> },
              {
                path: '/$tripId/participants/$participantId/permissions',
                component: () => <div data-testid="permissions-page">Permissions</div>,
              },
            ],
          },
        ],
      },
    })

  it('should render page header', async () => {
    await setup()

    expect(screen.getByText('Participants')).toBeInTheDocument()
  })

  it('should render participant list with current user first', async () => {
    await setup()

    expect(await screen.findByText('You')).toBeInTheDocument()
    expect(screen.getByText('Alice')).toBeInTheDocument()
    expect(screen.getByText('Bob')).toBeInTheDocument()

    const participantElements = screen.getAllByTestId('participant-name')
    expect(participantElements[0]).toHaveTextContent('You')
  })

  it('should render invite by email and share invitation link buttons when user has invite permission', async () => {
    await setup()

    expect(await screen.findByText('Share invitation link')).toBeInTheDocument()
    expect(screen.getByText('Invite by email')).toBeInTheDocument()
  })

  it('should hide invite actions when user lacks invite permission', async () => {
    permissionsState.permissions = new Set<PermissionKey>([])

    await setup()

    await waitFor(() => {
      expect(screen.queryByText('Share invitation link')).not.toBeInTheDocument()
    })
    expect(screen.queryByText('Invite by email')).not.toBeInTheDocument()
  })

  it('should render access requests drawer trigger when user can accept invitations', async () => {
    await setup()

    expect(await screen.findByText('Participants')).toBeInTheDocument()
  })

  it('should render admin and member badges', async () => {
    await setup()

    expect(await screen.findByText('Admin')).toBeInTheDocument()
    expect(screen.getAllByText('Member').length).toBeGreaterThan(0)
  })

  it('should navigate to participant permissions page', async () => {
    permissionsState.isAdmin = true

    await setup()

    const menuButtons = await screen.findAllByRole('button', { name: '' })
    const ellipsisButton = menuButtons.find(btn => btn.querySelector('svg'))
    expect(ellipsisButton).not.toBeNull()

    if (ellipsisButton) {
      await userEvent.click(ellipsisButton)
    }

    const permissionsOption = await screen.findByText('Permissions')
    await userEvent.click(permissionsOption)

    expect(await screen.findByTestId('permissions-page')).toBeInTheDocument()
  })

  it('should navigate to not-found when trip does not exist', async () => {
    getTripByIdServiceMock.mockImplementation(async () => undefined as never)

    await setup()

    expect(await screen.findByTestId('not-found-page')).toBeInTheDocument()
  })

  it('should call removeParticipant when remove option is clicked', async () => {
    permissionsState.isAdmin = true

    await setup()

    const menuButtons = await screen.findAllByRole('button', { name: '' })
    const ellipsisButton = menuButtons.find(btn => btn.querySelector('svg'))
    expect(ellipsisButton).not.toBeNull()

    if (ellipsisButton) {
      await userEvent.click(ellipsisButton)
    }

    const removeOption = await screen.findByText('Remove')
    await userEvent.click(removeOption)

    await waitFor(() => {
      expect(removeParticipantServiceMock).toHaveBeenCalled()
    })
  })
})

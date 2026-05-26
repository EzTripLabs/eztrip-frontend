import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { renderWithProviders } from '@/utils/tests/render-with-providers'
import { useProfilePageModel } from './page-model'
import { ProfilePageView } from './page-view'

vi.mock('@tanstack/react-router', async importOriginal => {
  const actual = await importOriginal<typeof import('@tanstack/react-router')>()
  return {
    ...actual,
    useParams: () => ({}),
  }
})

vi.mock('@/stores/auth-store', () => ({
  useAuthStore: (selector?: (state: unknown) => unknown) => {
    const state = {
      userSummary: {
        id: 'user-1',
        name: 'John Doe',
        avatar: {
          url: '/avatars/john.jpg',
          initials: 'JD',
          color: '#4f46e5',
        },
        language: 'en',
      },
      clearAuthState: vi.fn(),
    }
    return selector ? selector(state) : state
  },
}))

const deleteAccountServiceMock = vi.fn()

describe('<ProfilePage />', () => {
  const ComponentToRender = () => {
    const props = useProfilePageModel({ deleteAccountService: deleteAccountServiceMock })
    return <ProfilePageView {...props} />
  }

  const setup = async () =>
    renderWithProviders(<ComponentToRender />, {
      initialLocation: '/profile',
      mockRouteTree: {
        id: 'private',
        children: [
          { path: '/profile', renderChildren: true },
          { path: '/profile/edit', renderChildren: true },
        ],
      },
    })

  it('renders user avatar and name', async () => {
    await setup()

    expect(screen.getByTestId('profile-avatar')).toBeInTheDocument()
    expect(screen.getByText('John Doe')).toBeInTheDocument()
  })

  it('renders profile information link', async () => {
    await setup()

    const infoLink = screen.getByTestId('profile-settings-info-link')
    expect(infoLink).toBeInTheDocument()
    expect(screen.getByTestId('profile-edit-link')).toHaveAttribute('href', '/profile/edit')
  })

  it('renders remove account item', async () => {
    await setup()

    expect(screen.getByTestId('profile-settings-remove-link')).toBeInTheDocument()
    expect(screen.getByText('Remove account')).toBeInTheDocument()
    expect(screen.getByText('Permanently delete your account and all your data')).toBeInTheDocument()
  })

  it('opens delete confirmation dialog when clicking remove account', async () => {
    await setup()

    await userEvent.click(screen.getByTestId('profile-settings-remove-link'))

    expect(screen.getByTestId('delete-account-confirmation-input')).toBeInTheDocument()
    expect(screen.getByTestId('delete-account-confirm-button')).toBeDisabled()
  })

  it('enables delete button when typing the confirmation word', async () => {
    await setup()

    await userEvent.click(screen.getByTestId('profile-settings-remove-link'))
    await userEvent.type(screen.getByTestId('delete-account-confirmation-input'), 'DELETE')

    waitFor(() => {
      expect(screen.getByTestId('delete-account-confirm-button')).toBeEnabled()
    })
  })

  it('calls deleteAccountService on confirm', async () => {
    await setup()

    await userEvent.click(screen.getByTestId('profile-settings-remove-link'))
    await userEvent.type(screen.getByTestId('delete-account-confirmation-input'), 'DELETE')

    waitFor(() => {
      expect(screen.getByTestId('delete-account-confirm-button')).toBeEnabled()
    })

    await userEvent.click(screen.getByTestId('delete-account-confirm-button'))

    waitFor(() => {
      expect(deleteAccountServiceMock).toHaveBeenCalledTimes(1)
    })
  })
})

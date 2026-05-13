import { screen } from '@testing-library/react'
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
    }
    return selector ? selector(state) : state
  },
}))

describe('<ProfilePage />', () => {
  const ComponentToRender = () => {
    const props = useProfilePageModel()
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
})

import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { UploadService } from '@/services/uploads'
import type { UpdateUserProfileService } from '@/services/users'
import { sleep } from '@/utils/sleep'
import { renderWithProviders } from '@/utils/tests/render-with-providers'
import { useProfileEditPageModel } from './page-model'
import { ProfileEditPageView } from './page-view'

vi.mock('@tanstack/react-router', async importOriginal => {
  const actual = await importOriginal<typeof import('@tanstack/react-router')>()
  return {
    ...actual,
    useParams: () => ({}),
  }
})

vi.mock('./_components/avatar-crop-dialog', () => ({
  AvatarCropDialog: ({ onCropComplete }: { open: boolean; onCropComplete: (blob: Blob) => void }) => {
    return (
      <div data-testid="avatar-crop-dialog">
        <button
          type="button"
          data-testid="crop-apply-button"
          onClick={() => {
            onCropComplete(new Blob(['fake'], { type: 'image/jpeg' }))
          }}
        >
          Apply
        </button>
      </div>
    )
  },
}))

const mockUserSummary = {
  id: 'user-1',
  name: 'John Doe',
  avatar: {
    url: '/avatars/john.jpg',
    initials: 'JD',
    color: '#4f46e5',
    updatedAt: '2026-05-14T00:00:00Z',
  },
  language: 'en',
}

const mockUpdateUserSummary = vi.fn()

vi.mock('@/stores/auth-store', () => ({
  useAuthStore: (selector?: (state: unknown) => unknown) => {
    const state = {
      userSummary: mockUserSummary,
      updateUserSummary: mockUpdateUserSummary,
    }
    return selector ? selector(state) : state
  },
}))

const userSummaryResponse = {
  id: 'user-1',
  name: 'John Doe Updated',
  avatar: {
    url: '/avatars/john-updated.jpg',
    initials: 'JD',
    color: '#7c3aed',
  },
  language: 'en',
}

describe('<ProfileEditPage />', () => {
  const uploadServiceMock = vi.fn<UploadService>()
  const updateUserProfileServiceMock = vi.fn<UpdateUserProfileService>()

  beforeEach(() => {
    uploadServiceMock.mockReset()
    updateUserProfileServiceMock.mockReset()
    mockUpdateUserSummary.mockReset()

    uploadServiceMock.mockResolvedValue({ key: 'avatars/new-key' })
    updateUserProfileServiceMock.mockResolvedValue(userSummaryResponse)
  })

  const ComponentToRender = () => {
    const props = useProfileEditPageModel({
      uploadService: uploadServiceMock,
      updateUserProfileService: updateUserProfileServiceMock,
    })

    return <ProfileEditPageView {...props} />
  }

  const setup = async () =>
    renderWithProviders(<ComponentToRender />, {
      initialLocation: '/profile/edit',
      mockRouteTree: {
        id: 'private',
        children: [
          { path: '/profile', renderChildren: true },
          { path: '/profile/edit', renderChildren: true },
        ],
      },
    })

  it('renders the form with user data loaded', async () => {
    await setup()

    await waitFor(() => {
      expect(screen.getByTestId('profile-edit-form')).toBeInTheDocument()
    })

    expect(screen.getByTestId('name-input')).toHaveValue('John Doe')
    expect(screen.getByTestId('save-profile-button')).toBeDisabled()
  })

  it('renders mode switcher and defaults to photo mode when user has photo', async () => {
    await setup()

    await waitFor(() => expect(screen.getByTestId('profile-edit-form')).toBeInTheDocument())

    expect(screen.getByTestId('avatar-mode-switcher')).toBeInTheDocument()
    expect(screen.getByTestId('avatar-mode-photo')).toBeInTheDocument()
    expect(screen.getByTestId('avatar-mode-initials')).toBeInTheDocument()

    expect(screen.getByTestId('avatar-mode-photo')).toHaveAttribute('aria-selected', 'true')
    expect(screen.getByTestId('avatar-mode-initials')).toHaveAttribute('aria-selected', 'false')
  })

  it('switches to initials mode and shows color picker', async () => {
    await setup()

    await waitFor(() => expect(screen.getByTestId('profile-edit-form')).toBeInTheDocument())

    await userEvent.click(screen.getByTestId('avatar-mode-initials'))

    expect(screen.getByTestId('color-picker-trigger')).toBeInTheDocument()
  })

  it('opens color popover and selects a color', async () => {
    await setup()

    await waitFor(() => expect(screen.getByTestId('profile-edit-form')).toBeInTheDocument())

    await userEvent.click(screen.getByTestId('avatar-mode-initials'))

    await userEvent.click(screen.getByTestId('color-picker-trigger'))

    expect(screen.getByTestId('color-picker-popover')).toBeInTheDocument()

    const saveButton = screen.getByTestId('save-profile-button')
    expect(saveButton).toBeDisabled()

    await userEvent.click(screen.getByTestId('color-7c3aed'))

    expect(saveButton).not.toBeDisabled()
  })

  it('switches between modes preserving current avatar display', async () => {
    await setup()

    await waitFor(() => expect(screen.getByTestId('profile-edit-form')).toBeInTheDocument())

    await userEvent.click(screen.getByTestId('avatar-mode-initials'))
    expect(screen.getByTestId('color-picker-trigger')).toBeInTheDocument()

    await userEvent.click(screen.getByTestId('avatar-mode-photo'))
    expect(screen.queryByTestId('color-picker-trigger')).not.toBeInTheDocument()
  })

  it('enables save when name is changed', async () => {
    await setup()

    await waitFor(() => expect(screen.getByTestId('profile-edit-form')).toBeInTheDocument())

    const saveButton = screen.getByTestId('save-profile-button')
    const nameInput = screen.getByTestId('name-input')

    expect(saveButton).toBeDisabled()

    await userEvent.clear(nameInput)
    await userEvent.type(nameInput, 'John Doe Updated')

    expect(saveButton).not.toBeDisabled()
  })

  it('disables save when reverting name to original', async () => {
    await setup()

    await waitFor(() => expect(screen.getByTestId('profile-edit-form')).toBeInTheDocument())

    const saveButton = screen.getByTestId('save-profile-button')
    const nameInput = screen.getByTestId('name-input')

    await userEvent.clear(nameInput)
    await userEvent.type(nameInput, 'John Doe Updated')
    expect(saveButton).not.toBeDisabled()

    await userEvent.clear(nameInput)
    await userEvent.type(nameInput, 'John Doe')

    await waitFor(() => {
      expect(saveButton).toBeDisabled()
    })
  })

  it('shows validation error for empty name', async () => {
    await setup()

    await waitFor(() => expect(screen.getByTestId('profile-edit-form')).toBeInTheDocument())

    await userEvent.clear(screen.getByTestId('name-input'))
    await userEvent.click(screen.getByTestId('save-profile-button'))

    expect(await screen.findByTestId('name-error')).toHaveTextContent('Name must be at least 2 characters')
    expect(updateUserProfileServiceMock).not.toHaveBeenCalled()
  })

  it('submits the form and saves profile', async () => {
    await setup()

    await waitFor(() => expect(screen.getByTestId('profile-edit-form')).toBeInTheDocument())

    await userEvent.clear(screen.getByTestId('name-input'))
    await userEvent.type(screen.getByTestId('name-input'), 'John Doe Updated')
    await userEvent.click(screen.getByTestId('save-profile-button'))

    await waitFor(() => {
      expect(updateUserProfileServiceMock).toHaveBeenCalled()
    })

    expect(updateUserProfileServiceMock.mock.calls.at(-1)?.[0]).toEqual({
      name: 'John Doe Updated',
      avatar: {
        imageTempPath: null,
        color: '#4f46e5',
        deleteImage: false,
      },
    })
  })

  it('submits with new color when color changes', async () => {
    await setup()

    await waitFor(() => expect(screen.getByTestId('profile-edit-form')).toBeInTheDocument())

    await userEvent.click(screen.getByTestId('avatar-mode-initials'))
    await userEvent.click(screen.getByTestId('color-picker-trigger'))
    await userEvent.click(screen.getByTestId('color-7c3aed'))

    await userEvent.clear(screen.getByTestId('name-input'))
    await userEvent.type(screen.getByTestId('name-input'), 'John Doe Updated')
    await userEvent.click(screen.getByTestId('save-profile-button'))

    await waitFor(() => {
      expect(updateUserProfileServiceMock).toHaveBeenCalled()
    })

    expect(updateUserProfileServiceMock.mock.calls.at(-1)?.[0]).toEqual({
      name: 'John Doe Updated',
      avatar: {
        imageTempPath: null,
        color: '#7c3aed',
        deleteImage: false,
      },
    })
  })

  it('disables save button while saving', async () => {
    updateUserProfileServiceMock.mockImplementation(async () => {
      await sleep(200)
      return userSummaryResponse
    })

    await setup()

    await waitFor(() => expect(screen.getByTestId('profile-edit-form')).toBeInTheDocument())

    const saveButton = screen.getByTestId('save-profile-button')
    expect(saveButton).toBeDisabled()

    await userEvent.clear(screen.getByTestId('name-input'))
    await userEvent.type(screen.getByTestId('name-input'), 'John Doe Updated')
    expect(saveButton).not.toBeDisabled()

    await userEvent.click(saveButton)

    await waitFor(() => {
      expect(saveButton).toBeDisabled()
    })
  })

  it('opens crop dialog when file is selected in photo mode', async () => {
    await setup()

    await waitFor(() => expect(screen.getByTestId('profile-edit-form')).toBeInTheDocument())

    const fileInput = screen.getByTestId('profile-edit-avatar-input')
    const file = new File(['fake-image'], 'photo.jpg', { type: 'image/jpeg' })

    await userEvent.upload(fileInput, file)

    await waitFor(() => {
      expect(screen.getByTestId('avatar-crop-dialog')).toBeInTheDocument()
    })
  })

  it('uploads cropped image when crop is applied', async () => {
    await setup()

    await waitFor(() => expect(screen.getByTestId('profile-edit-form')).toBeInTheDocument())

    const fileInput = screen.getByTestId('profile-edit-avatar-input')
    const file = new File(['fake-image'], 'photo.jpg', { type: 'image/jpeg' })

    await userEvent.upload(fileInput, file)

    await waitFor(() => {
      expect(screen.getByTestId('avatar-crop-dialog')).toBeInTheDocument()
    })

    await userEvent.click(screen.getByTestId('crop-apply-button'))

    await waitFor(() => {
      expect(uploadServiceMock).toHaveBeenCalled()
    })
  })

  it('navigates back to profile after save', async () => {
    await setup()

    await waitFor(() => expect(screen.getByTestId('profile-edit-form')).toBeInTheDocument())

    await userEvent.clear(screen.getByTestId('name-input'))
    await userEvent.type(screen.getByTestId('name-input'), 'John Doe Updated')
    await userEvent.click(screen.getByTestId('save-profile-button'))

    await waitFor(() => {
      expect(screen.getByTestId('location-path')).toHaveTextContent('/profile')
    })
  })

  it('back button does not call save service', async () => {
    await setup()

    await waitFor(() => expect(screen.getByTestId('profile-edit-form')).toBeInTheDocument())

    await userEvent.clear(screen.getByTestId('name-input'))
    await userEvent.type(screen.getByTestId('name-input'), 'John Doe Updated')
    await userEvent.click(screen.getByRole('link', { name: /back/i }))

    expect(updateUserProfileServiceMock).not.toHaveBeenCalled()
  })
})

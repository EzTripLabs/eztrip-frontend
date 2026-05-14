import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { resources } from '@/i18n'
import type { LogoutService } from '@/services/auth'
import type { GetTripsService } from '@/services/trips'
import type { ChangeLanguageService } from '@/services/users'
import type { TripSummary } from '@/types/trip-types'
import type { UserSummary } from '@/types/user-types'
import { renderWithProviders } from '@/utils/tests/render-with-providers'
import { useTripsPageModel } from './page-model'
import { TripsPageView } from './page-view'

describe('<TripsPage />', () => {
  const userMock: UserSummary = {
    id: '1',
    name: 'John Doe',
    avatar: { url: '', initials: 'EN', color: '#000', updatedAt: '2026-05-14T00:00:00Z' },
    language: 'enUS',
  }
  const getTripsServiceMock = vi.fn<GetTripsService>()
  const changeLanguageServiceMock = vi.fn<ChangeLanguageService>()
  const changeLanguageStateMock = vi.fn<(language: string) => void>()
  const logoutServiceMock = vi.fn<LogoutService>()
  const clearAuthStateMock = vi.fn()

  beforeEach(() => {
    getTripsServiceMock.mockClear()
    getTripsServiceMock.mockImplementation(async () => [])

    changeLanguageServiceMock.mockClear()

    changeLanguageStateMock.mockClear()

    logoutServiceMock.mockClear()

    clearAuthStateMock.mockClear()

    i18n.use(initReactI18next).init({
      resources,
      lng: 'en',
      keySeparator: false,
      interpolation: {
        escapeValue: false,
      },
    })
  })

  const ComponentToRender = () => {
    const props = useTripsPageModel({
      userSummary: userMock,
      getTripsService: getTripsServiceMock,
      changeLanguageService: changeLanguageServiceMock,
      changeLanguageState: changeLanguageStateMock,
      logoutService: logoutServiceMock,
      clearAuthState: clearAuthStateMock,
    })

    return <TripsPageView {...props} />
  }

  it('should display an empty state when no trips have been created', async () => {
    await renderWithProviders(<ComponentToRender />, {
      initialLocation: '/trips',
    })

    expect(await screen.findByTestId('trips-empty-state')).toBeInTheDocument()

    expect(screen.getByTestId('plan-trip-button')).toBeInTheDocument()
  })

  it('should navigate to create trip page when clicking sign up link', async () => {
    await renderWithProviders(<ComponentToRender />, {
      initialLocation: '/trips',
    })

    await userEvent.click(await screen.findByTestId('plan-trip-button'))

    await waitFor(() => {
      expect(screen.getByTestId('location-path')).toHaveTextContent('/trips/create')
    })
  })

  it('should open user settings and render itens correctly when clicking on the avatar', async () => {
    await renderWithProviders(<ComponentToRender />, {
      initialLocation: '/trips',
    })

    expect(screen.queryByTestId('user-settings-container')).not.toBeInTheDocument()

    const userAvatar = screen.getByTestId('user-avatar')

    await userEvent.click(userAvatar)

    expect(screen.getByTestId('user-settings-container')).toBeInTheDocument()

    expect(screen.getByTestId('user-settings-avatar')).toBeInTheDocument()
    expect(screen.getByTestId('user-settings-name')).toHaveTextContent(userMock.name)
  })

  it('should logout user and redirect to login when clicking on the sign-out button of user settings', async () => {
    await renderWithProviders(<ComponentToRender />, {
      initialLocation: '/trips',
    })

    await userEvent.click(screen.getByTestId('user-avatar'))

    expect(screen.getByTestId('user-settings-container')).toBeInTheDocument()

    await userEvent.click(screen.getByTestId('user-settings-logout-button'))

    expect(logoutServiceMock).toHaveBeenCalledOnce()
    expect(clearAuthStateMock).toHaveBeenCalledOnce()

    expect(screen.getByTestId('location-path')).toHaveTextContent('/login')
  })

  it('should change language when selecting other language on language settings', async () => {
    await renderWithProviders(<ComponentToRender />, {
      initialLocation: '/trips',
    })

    await userEvent.click(screen.getByTestId('user-avatar'))

    expect(screen.getByTestId('user-settings-container')).toBeInTheDocument()

    await userEvent.click(screen.getByTestId('user-settings-language-button'))

    expect(screen.getByTestId('language-settings-container')).toBeInTheDocument()

    await userEvent.click(await screen.findByTestId('select-language-trigger'))

    await userEvent.click(await screen.findByTestId('option-ptBR'))

    await userEvent.click(await screen.findByTestId('language-settings-save-button'))

    expect(changeLanguageServiceMock).toHaveBeenCalledOnce()
    expect(changeLanguageStateMock).toHaveBeenCalledOnce()
    expect(changeLanguageStateMock).toHaveBeenCalledWith('ptBR')
  })

  it('should list and filter trips by name and destination', async () => {
    const tripsMock: TripSummary[] = [
      {
        id: '1',
        name: 'Beach Trip',
        destination: 'Bahamas',
        startAt: new Date('2024-01-01'),
        endAt: new Date('2024-01-05'),
        finished: false,
        createdBy: '1',
        createdAt: new Date(),
        updatedAt: new Date(),
        participants: [],
      },
      {
        id: '2',
        name: 'Mountain Escape',
        destination: 'Alps',
        startAt: new Date('2024-02-01'),
        endAt: new Date('2024-02-05'),
        finished: false,
        createdBy: '1',
        createdAt: new Date(),
        updatedAt: new Date(),
        participants: [],
      },
    ]

    getTripsServiceMock.mockImplementationOnce(async () => tripsMock)

    await renderWithProviders(<ComponentToRender />, {
      initialLocation: '/trips',
    })

    // both present initially
    expect(await screen.findByText('Beach Trip')).toBeInTheDocument()
    expect(await screen.findByText('Mountain Escape')).toBeInTheDocument()

    const input = (await screen.findByTestId('search-trips-input')) as HTMLInputElement

    await userEvent.type(input, 'beach')

    expect(screen.getByText('Beach Trip')).toBeInTheDocument()
    expect(screen.queryByText('Mountain Escape')).not.toBeInTheDocument()

    await userEvent.clear(input)

    expect(await screen.findByText('Beach Trip')).toBeInTheDocument()
    expect(await screen.findByText('Mountain Escape')).toBeInTheDocument()

    await userEvent.type(input, 'alps')

    expect(screen.getByText('Mountain Escape')).toBeInTheDocument()
    expect(screen.queryByText('Beach Trip')).not.toBeInTheDocument()
  })
})

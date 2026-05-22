import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { CreateTripService } from '@/services/trips'
import { DEFAULT_PERMISSIONS } from '@/types/permissions-types'
import { renderWithProviders } from '@/utils/tests/render-with-providers'
import { groupedPermissions, useCreateTripModel } from './page-model'
import { CreateTripPageView } from './page-view'

describe('<CreateTripPage />', () => {
  const createTripServiceMock = vi.fn<CreateTripService>()

  beforeEach(() => {
    createTripServiceMock.mockClear()
  })

  const ComponentToRender = () => {
    const props = useCreateTripModel({
      createTripService: createTripServiceMock,
      sendEmailInvitationsService: vi.fn(),
    })

    return <CreateTripPageView {...props} />
  }

  // Helper para selecionar um dia do calendário usando data-day
  const selectCalendarDay = (date: Date) => {
    const dateString = date.toLocaleDateString()
    // Usa querySelector para buscar pelo data-day que está no formato MM/DD/YYYY
    const button = document.querySelector(`button[data-day="${dateString}"]`) as HTMLButtonElement
    if (!button) {
      throw new Error(`Could not find calendar day button for date ${dateString}`)
    }
    return button
  }

  const setup = () =>
    renderWithProviders(<ComponentToRender />, {
      initialLocation: '/create',
    })

  const selectDateRange = async (start: Date, end: Date) => {
    await userEvent.click(screen.getByTestId('date-range-picker-trigger'))
    await waitFor(() => expect(screen.getByRole('grid')).toBeInTheDocument())

    await userEvent.click(selectCalendarDay(start))
    await userEvent.click(selectCalendarDay(end))
  }

  const fillStep1 = async () => {
    await userEvent.type(screen.getByTestId('name-input'), 'Trip to Paris')
    await userEvent.type(screen.getByTestId('destination-input'), 'Paris, France')
    await selectDateRange(new Date(), new Date(Date.now() + 86400000))
  }

  const goToStep2 = async () => {
    await fillStep1()
    await userEvent.click(screen.getByTestId('submit-button'))
    await waitFor(() => screen.getByTestId('form-step-2'))
  }

  const goToStep3 = async () => {
    await goToStep2()
    await userEvent.click(screen.getByTestId('submit-button'))
    await waitFor(() => screen.getByTestId('form-step-3'))
  }

  describe('initial render', () => {
    it('should render step 1 correctly', async () => {
      await setup()
      expect(screen.getByTestId('form-step-1')).toBeInTheDocument()
      expect(screen.getByTestId('name-input')).toBeInTheDocument()
      expect(screen.getByTestId('destination-input')).toBeInTheDocument()
    })

    it('should navigate back on step 1 back-button', async () => {
      await setup()
      await userEvent.click(screen.getByTestId('back-button'))
      expect(screen.getByTestId('location-path')).not.toHaveTextContent('/create')
    })
  })

  describe('step 1 validation', () => {
    it('should show errors when submitting empty fields', async () => {
      await setup()
      await userEvent.click(screen.getByTestId('submit-button'))
      expect(screen.getByTestId('name-error')).toBeInTheDocument()
      expect(screen.getByTestId('destination-error')).toBeInTheDocument()
      expect(screen.getByTestId('period-error')).toBeInTheDocument()
    })
  })

  describe('step 2', () => {
    it('should render step 2 correctly', async () => {
      await setup()
      await goToStep2()

      expect(screen.getByText('Invitations')).toBeInTheDocument()

      for (const groupPermission of groupedPermissions) {
        expect(screen.getByText(groupPermission.groupLabel)).toBeInTheDocument()

        for (const permission of groupPermission.permissions) {
          expect(screen.getByText(permission.label)).toBeInTheDocument()

          expect(screen.getByTestId(`${permission.permission}-permission-switch`)).toHaveAttribute(
            'aria-checked',
            String(DEFAULT_PERMISSIONS[permission.permission]),
          )
        }
      }
      expect(screen.getByTestId('submit-button')).toHaveTextContent('Next')
    })

    it('should go back to step 1 and preserve data', async () => {
      await setup()
      await goToStep2()

      await userEvent.click(screen.getByTestId('back-button'))
      await waitFor(() => screen.getByTestId('form-step-1'))

      expect(screen.getByTestId('name-input')).toHaveValue('Trip to Paris')
    })

    it('should toggle permissions switches', async () => {
      await setup()
      await goToStep2()

      const switches = screen.getAllByRole('switch')

      const anySwitch = switches[0]

      expect(anySwitch).toHaveAttribute('aria-checked', 'false')

      await userEvent.click(anySwitch)

      expect(anySwitch).toHaveAttribute('aria-checked', 'true')
    })
  })

  describe('full flow', () => {
    it('should submit and call createTripService', async () => {
      createTripServiceMock.mockImplementation(async () => ({ tripId: '1' }))
      await setup()
      await goToStep3()

      await userEvent.click(screen.getByTestId('submit-button'))

      expect(createTripServiceMock).toHaveBeenCalled()
    })

    it('should render step 3 correctly', async () => {
      await setup()
      await goToStep3()

      expect(screen.getByTestId('form-step-3')).toBeInTheDocument()
      expect(screen.getByPlaceholderText('email@example.com')).toBeInTheDocument()
      expect(screen.getByTestId('submit-button')).toHaveTextContent('Create trip')
    })
  })
})

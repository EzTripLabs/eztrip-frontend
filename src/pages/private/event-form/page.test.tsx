import { fireEvent, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { JSX } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { AddEventService, GetEventByIdService, UpdateEventService } from '@/services/event'
import type { GetTripByIdService } from '@/services/trips'
import type { EventSummary } from '@/types/event-types'
import type { PermissionKey } from '@/types/permissions-types'
import type { TripSummary } from '@/types/trip-types'
import { renderWithProviders } from '@/utils/tests/render-with-providers'
import { useEventFormPageModel } from './page-model'
import { EventFormPageView } from './page-view'

const permissionsState = {
  isAdmin: false,
  permissions: new Set<PermissionKey>(['Events.Add']),
}

vi.mock('@/hooks/helpers/use-permissions', () => ({
  usePermissions: () => ({
    isAdmin: permissionsState.isAdmin,
    permissions: permissionsState.permissions,
    hasPermission: (permission: PermissionKey) =>
      permissionsState.permissions.has(permission) || permissionsState.isAdmin,
    hasAnyPermission: () => true,
    hasAllPermission: () => true,
    canManageExpense: () => false,
    canManageEvent: (ownerId: string | undefined) => permissionsState.isAdmin || ownerId === 'user-1',
  }),
}))

vi.mock('@/components/date-picker', () => ({
  DatePicker: (props: { value?: Date; onChange: (date: Date | undefined) => void; placeholder?: string }) => (
    <input
      data-testid="mock-date-picker"
      value={props.value ? props.value.toISOString().split('T')[0] : ''}
      onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
        const date = e.target.value ? new Date(`${e.target.value}T00:00:00`) : undefined
        props.onChange(date)
      }}
      placeholder={props.placeholder}
    />
  ),
}))

describe('<EventFormPage />', () => {
  const getTripByIdServiceMock = vi.fn<GetTripByIdService>()
  const getEventByIdServiceMock = vi.fn<GetEventByIdService>()
  const addEventServiceMock = vi.fn<AddEventService>()
  const updateEventServiceMock = vi.fn<UpdateEventService>()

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
      {
        tripId,
        userId: 'user-2',
        name: 'Alice',
        isAdmin: false,
        avatar: { url: '', initials: 'A', color: '#222' },
      },
    ],
  }

  const editingEventMock: EventSummary = {
    id: 'event-1',
    name: 'Museum Visit',
    description: 'Art museum',
    address: '123 Main St',
    startAt: '2026-07-02T10:00:00.000Z',
    endAt: '2026-07-02T12:00:00.000Z',
    participantsIds: ['user-1', 'user-2'],
    expensesIds: ['user-1', 'user-2'],
    metadata: { activityType: 'museum', avgCost: 'low' },
    createdBy: 'user-1',
  }

  const editEventOtherCreatorMock: EventSummary = {
    ...editingEventMock,
    createdBy: 'user-2',
  }

  beforeEach(() => {
    vi.clearAllMocks()
    permissionsState.isAdmin = false
    permissionsState.permissions = new Set<PermissionKey>(['Events.Add'])

    getTripByIdServiceMock.mockReset()
    getEventByIdServiceMock.mockReset()
    addEventServiceMock.mockReset()
    updateEventServiceMock.mockReset()

    getTripByIdServiceMock.mockImplementation(async () => tripSummaryMock)
    getEventByIdServiceMock.mockImplementation(async () => editingEventMock)
  })

  const AddModeComponent = () => {
    const props = useEventFormPageModel({
      tripId,
      getTripByIdService: getTripByIdServiceMock,
      getEventByIdService: getEventByIdServiceMock,
      addEventService: addEventServiceMock,
      updateEventService: updateEventServiceMock,
    })
    return <EventFormPageView {...props} />
  }

  const EditModeComponent = () => {
    const props = useEventFormPageModel({
      tripId,
      eventId: 'event-1',
      getTripByIdService: getTripByIdServiceMock,
      getEventByIdService: getEventByIdServiceMock,
      addEventService: addEventServiceMock,
      updateEventService: updateEventServiceMock,
    })
    return <EventFormPageView {...props} />
  }

  const setup = (component: JSX.Element) =>
    renderWithProviders(component, {
      initialLocation: `/trips/${tripId}/events/add`,
      mockRouteTree: {
        id: 'private',
        children: [
          {
            path: '/trips',
            children: [
              { path: '/$tripId/events/add', renderChildren: true },
              { path: '/$tripId/events/$eventId/edit', renderChildren: true },
              {
                path: '/$tripId/events',
                component: () => <div data-testid="events-page">Events</div>,
              },
              {
                path: '/$tripId/not-found',
                component: () => <div data-testid="not-found-page">Not Found</div>,
              },
            ],
          },
        ],
      },
    })

  describe('add mode', () => {
    it('should render form fields', async () => {
      await setup(<AddModeComponent />)

      expect(await screen.findByRole('heading', { name: 'Add place' })).toBeInTheDocument()
      expect(screen.getByText('Place name')).toBeInTheDocument()
      expect(screen.getByText('Description')).toBeInTheDocument()
      expect(screen.getByText('Address')).toBeInTheDocument()
      expect(screen.getAllByText('Date').length).toBeGreaterThanOrEqual(1)
      expect(screen.getByText('Start time')).toBeInTheDocument()
      expect(screen.getByText('End time')).toBeInTheDocument()
      expect(screen.getByText('Average cost')).toBeInTheDocument()
      expect(screen.getByText('Event type')).toBeInTheDocument()
      expect(screen.getByText('Participants')).toBeInTheDocument()
    })

    it('should show validation errors on empty submit', async () => {
      await setup(<AddModeComponent />)

      const submitBtn = await screen.findByTestId('event-form-submit-button')

      await userEvent.click(submitBtn)

      await waitFor(() => {
        expect(screen.getByText('Name must be at least 2 characters')).toBeInTheDocument()
        expect(screen.getByText('Date is required')).toBeInTheDocument()
        expect(screen.getByText('Time is required')).toBeInTheDocument()
      })
    })

    it('should show access denied when user lacks permission', async () => {
      permissionsState.permissions = new Set<PermissionKey>([])

      await setup(<AddModeComponent />)

      expect(await screen.findByText('Access denied')).toBeInTheDocument()
    })

    it('should call addEventService on valid submit', async () => {
      addEventServiceMock.mockImplementation(async () => ({ itemId: 'new-event-1' }))

      await setup(<AddModeComponent />)

      await userEvent.type(await screen.findByPlaceholderText(/Cristo Redentor/), 'Museum Visit')
      await userEvent.type(screen.getByPlaceholderText(/Brief description of the place/), 'Art museum')
      await userEvent.type(screen.getByPlaceholderText(/Av. Paulista/), '123 Main St')

      fireEvent.change(screen.getByTestId('mock-date-picker'), { target: { value: '2026-07-02' } })

      await userEvent.type(screen.getByLabelText('Start time'), '10:00')
      await userEvent.type(screen.getByLabelText(/End time/), '12:00')

      await userEvent.click(screen.getByText('$$'))
      await userEvent.click(screen.getByText('Museum'))

      const submitBtn = screen.getByRole('button', { name: 'Add place' })
      await userEvent.click(submitBtn)

      await waitFor(() => {
        expect(addEventServiceMock).toHaveBeenCalledWith(
          tripId,
          expect.objectContaining({
            name: 'Museum Visit',
            description: 'Art museum',
            address: '123 Main St',
            activityType: 'museum',
            avgCost: 'medium',
          }),
        )
      })
    })

    it('should toggle participant selection', async () => {
      await setup(<AddModeComponent />)

      const aliceCheckbox = await screen.findByTestId('participant-checkbox-user-2')
      expect(aliceCheckbox).not.toBeChecked()

      await userEvent.click(aliceCheckbox)
      expect(aliceCheckbox).toBeChecked()

      await userEvent.click(aliceCheckbox)
      expect(aliceCheckbox).not.toBeChecked()
    })

    it('should show custom type field when event type is Other', async () => {
      await setup(<AddModeComponent />)

      await userEvent.click(await screen.findByText('Other'))

      expect(screen.getByTestId('custom-type-input')).toBeInTheDocument()
    })

    it('should handle avgCost selection', async () => {
      await setup(<AddModeComponent />)

      const lowCost = await screen.findByText('$')
      const mediumCost = screen.getByText('$$')
      const highCost = screen.getByText('$$$')

      await userEvent.click(mediumCost)
      await userEvent.click(lowCost)
      await userEvent.click(highCost)
    })
  })

  describe('edit mode', () => {
    it('should render with pre-filled data', async () => {
      await setup(<EditModeComponent />)

      expect(await screen.findByText('Edit place')).toBeInTheDocument()
      expect(screen.getByDisplayValue('Museum Visit')).toBeInTheDocument()
      expect(screen.getByDisplayValue('Art museum')).toBeInTheDocument()
      expect(screen.getByDisplayValue('123 Main St')).toBeInTheDocument()
      expect(screen.queryByText('Participants')).not.toBeInTheDocument()
    })

    it('should show access denied when user cannot edit', async () => {
      getEventByIdServiceMock.mockImplementation(async () => editEventOtherCreatorMock)

      await setup(<EditModeComponent />)

      expect(await screen.findByText('Access denied')).toBeInTheDocument()
    })

    it('should call updateEventService on valid submit', async () => {
      updateEventServiceMock.mockImplementation(async () => {})

      await setup(<EditModeComponent />)

      expect(await screen.findByText('Edit place')).toBeInTheDocument()

      const nameInput = screen.getByDisplayValue('Museum Visit')
      await userEvent.clear(nameInput)
      await userEvent.type(nameInput, 'Museum Visit Updated')

      const submitBtn = screen.getByRole('button', { name: 'Save' })
      await userEvent.click(submitBtn)

      await waitFor(() => {
        expect(updateEventServiceMock).toHaveBeenCalledWith(
          tripId,
          'event-1',
          expect.objectContaining({ name: 'Museum Visit Updated' }),
        )
      })
    })

    it('should not render participants section', async () => {
      await setup(<EditModeComponent />)

      expect(await screen.findByText('Edit place')).toBeInTheDocument()
      expect(screen.queryByText('Participants')).not.toBeInTheDocument()
      expect(screen.queryByTestId('participant-checkbox-user-2')).not.toBeInTheDocument()
    })
  })
})

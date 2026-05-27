import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import React from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { GetEventsService } from '@/services/event'
import type { AddExpenseService, GetExpenseByIdService, UpdateExpenseService } from '@/services/expenses'
import type { GetTripByIdService } from '@/services/trips'
import type { PermissionKey } from '@/types/permissions-types'
import type { TripSummary } from '@/types/trip-types'
import type { UserSummary } from '@/types/user-types'
import { renderWithProviders } from '@/utils/tests/render-with-providers'
import { useExpenseFormPageModel } from './page-model'
import { ExpenseFormPageView } from './page-view'

const permissionsState = {
  isAdmin: false,
  permissions: new Set<PermissionKey>(['Expenses.Add']),
}

vi.mock('@/hooks/helpers/use-permissions', () => ({
  usePermissions: () => ({
    isAdmin: permissionsState.isAdmin,
    permissions: permissionsState.permissions,
    hasPermission: (permission: PermissionKey) =>
      permissionsState.permissions.has(permission) || permissionsState.isAdmin,
    hasAnyPermission: () => true,
    hasAllPermission: () => true,
    canManageExpense: () => permissionsState.isAdmin,
    canManageEvent: () => false,
  }),
}))

describe('<ExpenseFormPage />', () => {
  const userMock: UserSummary = {
    id: 'user-1',
    name: 'Current User',
    avatar: { url: '', initials: 'CU', color: '#111', updatedAt: '2026-01-01T00:00:00Z' },
    language: 'en',
  }

  const getTripByIdServiceMock = vi.fn<GetTripByIdService>()
  const getExpenseByIdServiceMock = vi.fn<GetExpenseByIdService>()
  const getEventsServiceMock = vi.fn<GetEventsService>()
  const addExpenseServiceMock = vi.fn<AddExpenseService>()
  const updateExpenseServiceMock = vi.fn<UpdateExpenseService>()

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
    ],
  }

  beforeEach(() => {
    vi.clearAllMocks()
    permissionsState.isAdmin = false
    permissionsState.permissions = new Set<PermissionKey>(['Expenses.Add'])

    getTripByIdServiceMock.mockReset()
    getExpenseByIdServiceMock.mockReset()
    getEventsServiceMock.mockReset()
    addExpenseServiceMock.mockReset()
    updateExpenseServiceMock.mockReset()

    getTripByIdServiceMock.mockImplementation(async () => tripSummaryMock)
    getEventsServiceMock.mockImplementation(async () => [])
  })

  const AddModeComponent = () => {
    const props = useExpenseFormPageModel({
      tripId,
      expenseId: undefined,
      eventId: undefined,
      userSummary: userMock,
      getTripByIdService: getTripByIdServiceMock,
      getExpenseByIdService: getExpenseByIdServiceMock,
      getEventsService: getEventsServiceMock,
      addExpenseService: addExpenseServiceMock,
      updateExpenseService: updateExpenseServiceMock,
    })
    return <ExpenseFormPageView {...props} />
  }

  const EditModeComponent = () => {
    const props = useExpenseFormPageModel({
      tripId,
      expenseId: 'expense-1',
      eventId: undefined,
      userSummary: userMock,
      getTripByIdService: getTripByIdServiceMock,
      getExpenseByIdService: getExpenseByIdServiceMock,
      getEventsService: getEventsServiceMock,
      addExpenseService: addExpenseServiceMock,
      updateExpenseService: updateExpenseServiceMock,
    })
    return <ExpenseFormPageView {...props} />
  }

  const setup = (component: React.JSX.Element) =>
    renderWithProviders(component, {
      initialLocation: `/trips/${tripId}/expenses/add`,
      mockRouteTree: {
        id: 'private',
        children: [
          {
            path: '/trips',
            children: [
              { path: '/$tripId/expenses/add', renderChildren: true },
              { path: '/$tripId/expenses', component: () => <div data-testid="expenses-page">Expenses</div> },
              { path: '/$tripId/not-found', component: () => <div data-testid="not-found-page">Not Found</div> },
            ],
          },
        ],
      },
    })

  describe('add mode', () => {
    it('should render form fields', async () => {
      await setup(<AddModeComponent />)

      expect(await screen.findByText('Add Expense')).toBeInTheDocument()
      expect(screen.getByText('Title')).toBeInTheDocument()
      expect(screen.getByText('Description')).toBeInTheDocument()
      expect(screen.getByText('Category')).toBeInTheDocument()
      expect(screen.getByText('Amount')).toBeInTheDocument()
      expect(screen.getByText('Participants')).toBeInTheDocument()
    })

    it('should show validation errors on empty submit', async () => {
      await setup(<AddModeComponent />)

      const submitBtn = await screen.findByText('Add expense')
      await userEvent.click(submitBtn)

      await waitFor(() => {
        expect(screen.getByText('Title is required')).toBeInTheDocument()
        expect(screen.getByText('Category is required')).toBeInTheDocument()
        expect(screen.getByText('Select at least one participant')).toBeInTheDocument()
      })
    })

    it('should add participants on toggle', async () => {
      await setup(<AddModeComponent />)

      const aliceToggle = await screen.findByText('Alice')
      await userEvent.click(aliceToggle)

      expect(screen.getByText('Alice')).toBeInTheDocument()
    })

    it('should call addExpenseService on valid submit', async () => {
      addExpenseServiceMock.mockImplementation(async () => {})

      await setup(<AddModeComponent />)

      await userEvent.type(await screen.findByPlaceholderText(/grocery/i), 'Dinner at restaurant')
      await userEvent.click(screen.getAllByRole('combobox')[0])
      await userEvent.click(screen.getByRole('option', { name: 'Food' }))
      await userEvent.type(screen.getByPlaceholderText(/R\$ 0/), '150')
      await userEvent.click(await screen.findByText('Alice'))

      const submitBtn = screen.getByText('Add expense')
      await userEvent.click(submitBtn)

      await waitFor(() => {
        expect(addExpenseServiceMock).toHaveBeenCalled()
      })
    })

    it('should show access denied when user lacks permission', async () => {
      permissionsState.permissions = new Set<PermissionKey>([])

      await setup(<AddModeComponent />)

      expect(await screen.findByText('Access denied')).toBeInTheDocument()
    })

    it('should navigate to not-found when trip does not exist', async () => {
      getTripByIdServiceMock.mockImplementation(async () => undefined as never)

      await setup(<AddModeComponent />)

      expect(await screen.findByTestId('not-found-page')).toBeInTheDocument()
    })
  })

  describe('edit mode', () => {
    it('should show edit expense header', async () => {
      permissionsState.isAdmin = true
      getExpenseByIdServiceMock.mockImplementation(async () => ({
        id: 'expense-1',
        tripId,
        title: 'Dinner',
        description: 'Pasta',
        category: 'Food',
        totalAmount: 150,
        currency: 'BRL',
        paidByUserId: 'user-1',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        assignments: [{ userId: 'user-1', owedAmount: 150 }],
        participantsCount: 1,
        totalOwed: 150,
        isPrivate: false,
      }))

      await setup(<EditModeComponent />)

      expect(await screen.findByText('Edit Expense')).toBeInTheDocument()
    })
  })
})

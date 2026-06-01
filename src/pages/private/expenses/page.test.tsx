import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { DeleteExpenseService, GetExpensesService } from '@/services/expenses'
import type { GetTripByIdService, SetParticipantBudgetService } from '@/services/trips'
import type { ExpenseSummary } from '@/types/expense-types'
import type { PermissionKey } from '@/types/permissions-types'
import type { TripSummary } from '@/types/trip-types'
import type { UserSummary } from '@/types/user-types'
import { renderWithProviders } from '@/utils/tests/render-with-providers'
import { useExpensesPageModel } from './page-model'
import { ExpensesPageView } from './page-view'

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

describe('<ExpensesPage />', () => {
  const userMock: UserSummary = {
    id: 'user-1',
    name: 'Current User',
    avatar: { url: '', initials: 'CU', color: '#111', updatedAt: '2026-01-01T00:00:00Z' },
    language: 'en',
  }

  const getTripByIdServiceMock = vi.fn<GetTripByIdService>()
  const getExpensesServiceMock = vi.fn<GetExpensesService>()
  const deleteExpenseServiceMock = vi.fn<DeleteExpenseService>()
  const setParticipantBudgetServiceMock = vi.fn<SetParticipantBudgetService>()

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

  const expenseMock = (overrides: Partial<ExpenseSummary> = {}): ExpenseSummary => ({
    id: 'expense-1',
    tripId,
    title: 'Dinner',
    description: 'Pasta and wine',
    category: 'Food',
    totalAmount: 150,
    currency: 'BRL',
    paidByUserId: 'user-1',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    assignments: [
      { userId: 'user-1', owedAmount: 75 },
      { userId: 'user-2', owedAmount: 75 },
    ],
    participantsCount: 2,
    totalOwed: 150,
    isPrivate: false,
    ...overrides,
  })

  beforeEach(() => {
    vi.clearAllMocks()
    permissionsState.isAdmin = false
    permissionsState.permissions = new Set<PermissionKey>(['Expenses.Add'])

    getTripByIdServiceMock.mockReset()
    getExpensesServiceMock.mockReset()
    deleteExpenseServiceMock.mockReset()

    getTripByIdServiceMock.mockImplementation(async () => tripSummaryMock)
  })

  const ComponentToRender = () => {
    const props = useExpensesPageModel({
      userSummary: userMock,
      getTripByIdService: getTripByIdServiceMock,
      getExpensesService: getExpensesServiceMock,
      deleteExpenseService: deleteExpenseServiceMock,
      setParticipantBudgetService: setParticipantBudgetServiceMock,
    })
    return <ExpensesPageView {...props} />
  }

  const setup = async () =>
    renderWithProviders(<ComponentToRender />, {
      initialLocation: `/trips/${tripId}/expenses`,
      mockRouteTree: {
        id: 'private',
        children: [
          {
            path: '/trips',
            children: [
              { path: '/$tripId/expenses', renderChildren: true },
              { path: '/$tripId/not-found', component: () => <div data-testid="not-found-page">Not Found</div> },
              { path: '/$tripId/expenses/add', component: () => <div data-testid="add-expense-page">Add Expense</div> },
              {
                path: '/$tripId/expenses/$expenseId/edit',
                component: () => <div data-testid="edit-expense-page">Edit Expense</div>,
              },
            ],
          },
        ],
      },
    })

  it('should render page header', async () => {
    getExpensesServiceMock.mockImplementation(async () => [])
    await setup()
    expect(screen.getByText('Expenses')).toBeInTheDocument()
  })

  it('should show empty state when there are no expenses', async () => {
    getExpensesServiceMock.mockImplementation(async () => [])

    await setup()

    expect(await screen.findByText('No expenses registered yet')).toBeInTheDocument()
    expect(screen.getByText('Add expense')).toBeInTheDocument()
  })

  it('should navigate to add expense page when clicking add button', async () => {
    getExpensesServiceMock.mockImplementation(async () => [])
    await setup()

    await userEvent.click(await screen.findByText('Add expense'))

    expect(await screen.findByTestId('add-expense-page')).toBeInTheDocument()
  })

  it('should render expense list', async () => {
    getExpensesServiceMock.mockImplementation(async () => [expenseMock()])

    await setup()

    expect(await screen.findByText('Dinner')).toBeInTheDocument()
  })

  it('should filter expenses by "mine"', async () => {
    getExpensesServiceMock.mockImplementation(async () => [
      expenseMock({
        id: '1',
        title: 'My Expense',
        paidByUserId: 'user-1',
        assignments: [{ userId: 'user-1', owedAmount: 150 }],
      }),
      expenseMock({
        id: '2',
        title: 'Their Expense',
        paidByUserId: 'user-2',
        assignments: [{ userId: 'user-2', owedAmount: 200 }],
      }),
    ])

    await setup()

    expect(await screen.findByText('My Expense')).toBeInTheDocument()
    expect(screen.getByText('Their Expense')).toBeInTheDocument()

    await userEvent.click(screen.getByRole('combobox'))
    await userEvent.click(screen.getByRole('option', { name: 'My expenses' }))

    expect(screen.getByText('My Expense')).toBeInTheDocument()
    expect(screen.queryByText('Their Expense')).not.toBeInTheDocument()

    await userEvent.click(screen.getByRole('combobox'))
    await userEvent.click(screen.getByRole('option', { name: 'All expenses' }))

    expect(screen.getByText('My Expense')).toBeInTheDocument()
    expect(screen.getByText('Their Expense')).toBeInTheDocument()
  })

  it('should navigate to not-found when trip does not exist', async () => {
    getExpensesServiceMock.mockImplementation(async () => [])
    getTripByIdServiceMock.mockImplementation(async () => undefined as never)

    await setup()

    expect(await screen.findByTestId('not-found-page')).toBeInTheDocument()
  })

  it('should open expense detail dialog on expense click', async () => {
    getExpensesServiceMock.mockImplementation(async () => [expenseMock()])

    await setup()

    await userEvent.click(await screen.findByText('Dinner'))

    expect(screen.getByText('Amount')).toBeInTheDocument()
    expect(screen.getByText('Paid by')).toBeInTheDocument()
    expect(screen.getAllByText('Current User')).toHaveLength(2)
  })

  it('should open delete confirmation dialog and confirm deletion', async () => {
    permissionsState.isAdmin = true
    getExpensesServiceMock.mockImplementation(async () => [expenseMock()])
    deleteExpenseServiceMock.mockImplementation(async () => {})

    await setup()
    await userEvent.click(await screen.findByText('Dinner'))

    const deleteBtn = screen.getByRole('button', { name: /^Delete$/ })
    await userEvent.click(deleteBtn)

    expect(screen.getByText('Delete expense')).toBeInTheDocument()
    expect(
      screen.getByText('Are you sure you want to delete this expense? This action cannot be undone.'),
    ).toBeInTheDocument()

    const confirmBtn = screen.getByRole('button', { name: /^Delete$/ })
    await userEvent.click(confirmBtn)

    await waitFor(() => {
      expect(deleteExpenseServiceMock).toHaveBeenCalled()
    })
  })

  it('should filter private expenses', async () => {
    getExpensesServiceMock.mockImplementation(async () => [
      expenseMock({ id: '1', title: 'Public Expense', isPrivate: false }),
      expenseMock({ id: '2', title: 'Private Expense', isPrivate: true }),
    ])

    await setup()

    expect(await screen.findByText('Public Expense')).toBeInTheDocument()
    expect(screen.getByText('Private Expense')).toBeInTheDocument()

    await userEvent.click(screen.getByRole('combobox'))
    await userEvent.click(screen.getByRole('option', { name: 'Private expenses' }))

    expect(screen.queryByText('Public Expense')).not.toBeInTheDocument()
    expect(screen.getByText('Private Expense')).toBeInTheDocument()
  })

  it('should show add expense button only when user has permission', async () => {
    permissionsState.permissions = new Set<PermissionKey>([])
    getExpensesServiceMock.mockImplementation(async () => [])

    await setup()

    expect(await screen.findByText('No expenses registered yet')).toBeInTheDocument()
    expect(screen.queryByText('Add expense')).not.toBeInTheDocument()
  })
})

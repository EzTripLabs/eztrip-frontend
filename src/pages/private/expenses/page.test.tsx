import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { DeleteExpenseService, GetExpensesService } from '@/services/expenses'
import type { GetParticipantBudgetService, SetParticipantBudgetService } from '@/services/participants'
import type { GetTripByIdService } from '@/services/trips'
import type { ExpenseSummary } from '@/types/expense-types'
import type { PermissionKey } from '@/types/permissions-types'
import type { BudgetSummary, TripSummary } from '@/types/trip-types'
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
  const getParticipantBudgetServiceMock = vi.fn<GetParticipantBudgetService>()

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

  const budgetSummaryMock: BudgetSummary = {
    amount: 5000,
    currency: 'BRL',
    used: 1234.5,
    remaining: 3765.5,
    usedPercent: 24.69,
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
    getParticipantBudgetServiceMock.mockReset()

    getTripByIdServiceMock.mockImplementation(async () => tripSummaryMock)
    getParticipantBudgetServiceMock.mockImplementation(async () => null)
  })

  const ComponentToRender = () => {
    const props = useExpensesPageModel({
      userSummary: userMock,
      getTripByIdService: getTripByIdServiceMock,
      getExpensesService: getExpensesServiceMock,
      deleteExpenseService: deleteExpenseServiceMock,
      setParticipantBudgetService: setParticipantBudgetServiceMock,
      getParticipantBudgetService: getParticipantBudgetServiceMock,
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

  it('shows AddBudgetCTA when no budget is set and expenses exist', async () => {
    getExpensesServiceMock.mockImplementation(async () => [expenseMock()])
    getParticipantBudgetServiceMock.mockImplementation(async () => null)

    await setup()

    expect(await screen.findByTestId('add-budget-cta')).toBeInTheDocument()
    expect(screen.queryByTestId('budget-card')).not.toBeInTheDocument()
  })

  it('shows BudgetCard when budget is set', async () => {
    getExpensesServiceMock.mockImplementation(async () => [expenseMock()])
    getParticipantBudgetServiceMock.mockImplementation(async () => budgetSummaryMock)

    await setup()

    expect(await screen.findByTestId('budget-card')).toBeInTheDocument()
    expect(screen.getByTestId('budget-used')).toBeInTheDocument()
    expect(screen.getByTestId('budget-remaining')).toBeInTheDocument()
    expect(screen.queryByTestId('add-budget-cta')).not.toBeInTheDocument()
  })

  it('opens budget drawer in add mode when clicking AddBudgetCTA', async () => {
    getExpensesServiceMock.mockImplementation(async () => [expenseMock()])
    getParticipantBudgetServiceMock.mockImplementation(async () => null)

    await setup()

    await userEvent.click(await screen.findByTestId('add-budget-cta'))

    expect(screen.getByTestId('budget-drawer')).toBeInTheDocument()
  })

  it('opens budget drawer in edit mode when clicking edit pencil', async () => {
    getExpensesServiceMock.mockImplementation(async () => [expenseMock()])
    getParticipantBudgetServiceMock.mockImplementation(async () => budgetSummaryMock)

    await setup()

    await userEvent.click(await screen.findByTestId('budget-card'))

    expect(screen.getByTestId('budget-drawer')).toBeInTheDocument()
  })

  it('submits budget form with pre-filled values in edit mode', async () => {
    getExpensesServiceMock.mockImplementation(async () => [expenseMock()])
    getParticipantBudgetServiceMock.mockImplementation(async () => budgetSummaryMock)
    setParticipantBudgetServiceMock.mockImplementation(async () => {})

    await setup()

    await userEvent.click(await screen.findByTestId('budget-card'))

    expect(screen.getByTestId('budget-drawer')).toBeInTheDocument()

    await userEvent.click(screen.getByTestId('budget-submit-btn'))

    await waitFor(() => {
      expect(setParticipantBudgetServiceMock).toHaveBeenCalledWith({
        tripId: 'trip-123',
        amount: 5000,
        currency: 'BRL',
      })
    })
  })

  it('calls getParticipantBudgetService on mount', async () => {
    getExpensesServiceMock.mockImplementation(async () => [])
    getParticipantBudgetServiceMock.mockImplementation(async () => null)

    await setup()

    await waitFor(() => {
      expect(getParticipantBudgetServiceMock).toHaveBeenCalledWith('trip-123', expect.any(AbortSignal))
    })
  })

  describe('TotalSection labels and values', () => {
    it('shows "Total spent on the trip" and "Your share" with correct amounts when filter is all', async () => {
      getExpensesServiceMock.mockImplementation(async () => [
        expenseMock({ id: '1', totalAmount: 200, assignments: [{ userId: 'user-1', owedAmount: 80 }] }),
      ])

      await setup()

      expect(await screen.findByText('Total spent on the trip')).toBeInTheDocument()
      expect(screen.getByText('Your share')).toBeInTheDocument()
      expect(screen.getByTestId('total-spending-cardtotal-BRL')).toHaveTextContent('200')
      expect(screen.getByTestId('total-spending-cardshare-BRL')).toHaveTextContent('80')
    })

    it('shows "Total shared with you" with correct amounts when filter is mine', async () => {
      getExpensesServiceMock.mockImplementation(async () => [
        expenseMock({
          id: '1',
          title: 'Mine',
          totalAmount: 300,
          assignments: [{ userId: 'user-1', owedAmount: 100 }],
        }),
        expenseMock({
          id: '2',
          title: 'Theirs',
          paidByUserId: 'user-2',
          totalAmount: 150,
          assignments: [{ userId: 'user-2', owedAmount: 150 }],
        }),
      ])

      await setup()

      await userEvent.click(await screen.findByRole('combobox'))
      await userEvent.click(screen.getByRole('option', { name: 'My expenses' }))

      expect(screen.getByText('Total shared with you')).toBeInTheDocument()
      expect(screen.getByText('Your share')).toBeInTheDocument()
      expect(screen.getByTestId('total-spending-cardtotal-BRL')).toHaveTextContent('300')
      expect(screen.getByTestId('total-spending-cardshare-BRL')).toHaveTextContent('100')
    })

    it('shows "Total private expenses" with correct amounts when filter is private', async () => {
      getExpensesServiceMock.mockImplementation(async () => [
        expenseMock({ id: '1', title: 'Public', isPrivate: false, totalAmount: 100 }),
        expenseMock({
          id: '2',
          title: 'Private',
          totalAmount: 250,
          isPrivate: true,
          assignments: [{ userId: 'user-1', owedAmount: 120 }],
        }),
      ])

      await setup()

      await userEvent.click(await screen.findByRole('combobox'))
      await userEvent.click(screen.getByRole('option', { name: 'Private expenses' }))

      expect(screen.getByText('Total private expenses')).toBeInTheDocument()
      expect(screen.getByText('Your share')).toBeInTheDocument()
      expect(screen.getByTestId('total-spending-cardtotal-BRL')).toHaveTextContent('250')
      expect(screen.getByTestId('total-spending-cardshare-BRL')).toHaveTextContent('120')
    })
  })
})

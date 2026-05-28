import { useMutation, useQuery } from '@tanstack/react-query'
import { useNavigate, useParams } from '@tanstack/react-router'
import { useCallback, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { useErrorHandler } from '@/hooks/helpers/use-error-handler'
import { usePermissions } from '@/hooks/helpers/use-permissions'
import type { DeleteExpenseService, GetExpensesService } from '@/services/expenses'
import type { GetTripByIdService } from '@/services/trips'
import { QueryKeys } from '@/types/query-keys'
import type { UserSummary } from '@/types/user-types'

export type ExpenseFilter = 'all' | 'mine' | 'private'

type UseExpensesPageModelProps = {
  userSummary: UserSummary | undefined
  getTripByIdService: GetTripByIdService
  getExpensesService: GetExpensesService
  deleteExpenseService: DeleteExpenseService
}

export const useExpensesPageModel = ({
  userSummary,
  getTripByIdService,
  getExpensesService,
  deleteExpenseService,
}: UseExpensesPageModelProps) => {
  const navigate = useNavigate()
  const { t } = useTranslation()
  const { tripId } = useParams({ from: '/private/trips/$tripId/expenses' })
  const { errorHandler } = useErrorHandler()
  const { hasPermission, canManageExpense } = usePermissions({ tripId })

  const [filter, setFilter] = useState<ExpenseFilter>('all')
  const [selectedExpenseId, setSelectedExpenseId] = useState<string | null>(null)
  const [expenseToDelete, setExpenseToDelete] = useState<string | null>(null)

  const { data: tripSummary } = useQuery({
    queryKey: [QueryKeys.GetTripById, tripId],
    queryFn: ({ signal }) => getTripByIdService(tripId, signal),
    enabled: !!tripId,
  })

  const { data: expenses = [], isLoading: isExpensesLoading } = useQuery({
    queryKey: [QueryKeys.GetExpenses, tripId],
    queryFn: ({ signal }) => getExpensesService({ tripId }, signal),
    enabled: !!tripId,
  })

  const { mutateAsync: deleteExpense, isPending: isDeletingExpense } = useMutation({
    mutationFn: deleteExpenseService,
    onSuccess(_data, _variables, _onMutateResult, context) {
      context.client.invalidateQueries({ queryKey: [QueryKeys.GetExpenses, tripId] })
      toast.success(t('Expense deleted successfully'))
      setExpenseToDelete(null)
    },
    onError: errorHandler,
  })

  const handleDeleteExpense = useCallback(async () => {
    if (!expenseToDelete) {
      return
    }

    await deleteExpense({ tripId, expenseId: expenseToDelete })
  }, [deleteExpense, tripId, expenseToDelete])

  const openAddExpense = useCallback(() => {
    if (!hasPermission('Expenses.Add')) {
      return
    }

    navigate({ to: '/trips/$tripId/expenses/add', params: { tripId } })
  }, [hasPermission, navigate, tripId])

  const openEditExpense = useCallback(
    (expenseId: string) => {
      const expense = expenses.find(item => item.id === expenseId)

      if (!canManageExpense(expense?.paidByUserId)) {
        return
      }

      navigate({ to: '/trips/$tripId/expenses/$expenseId/edit', params: { tripId, expenseId } })
    },
    [canManageExpense, expenses, navigate, tripId],
  )

  const filteredExpenses = (() => {
    switch (filter) {
      case 'mine':
        return expenses.filter(e => e.isPrivate || e.assignments.some(a => a.userId === userSummary?.id))
      case 'private':
        return expenses.filter(e => e.isPrivate)
      default:
        return expenses
    }
  })()

  type CurrencyGroup = {
    currency: string
    totalAmount: number
    categoryTotals: Record<string, number>
  }

  const currencyGroups = Object.values(
    filteredExpenses.reduce<Record<string, CurrencyGroup>>((acc, e) => {
      if (!acc[e.currency]) {
        acc[e.currency] = { currency: e.currency, totalAmount: 0, categoryTotals: {} }
      }
      acc[e.currency].totalAmount += e.totalAmount
      acc[e.currency].categoryTotals[e.category] = (acc[e.currency].categoryTotals[e.category] ?? 0) + e.totalAmount
      return acc
    }, {}),
  )

  const participants = tripSummary?.participants ?? []

  const selectedExpense = selectedExpenseId ? (expenses.find(e => e.id === selectedExpenseId) ?? null) : null

  return {
    tripSummary,
    isExpensesLoading,
    canAddExpense: hasPermission('Expenses.Add'),
    canManageExpense,
    expenses: filteredExpenses,
    filter,
    setFilter,
    currencyGroups,
    openAddExpense,
    participants,
    expenseToDelete,
    setExpenseToDelete,
    handleDeleteExpense,
    isDeletingExpense,
    openEditExpense,
    selectedExpense,
    setSelectedExpenseId,
  }
}

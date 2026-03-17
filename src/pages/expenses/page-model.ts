import { useMutation, useQuery } from '@tanstack/react-query'
import { useNavigate, useParams } from '@tanstack/react-router'
import { useCallback, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { useGetTrip } from '@/hooks/actions/use-get-trip'
import type { DeleteExpenseService, GetExpensesService } from '@/services/expenses'
import { QueryKeys } from '@/types/query-keys'
import type { UserSummary } from '@/types/user-types'
import { useErrorHandler } from '@/utils/use-error-handler'

type UseExpensesPageModelProps = {
  userSummary: UserSummary | undefined
  getExpensesService: GetExpensesService
  deleteExpenseService: DeleteExpenseService
}

export const useExpensesPageModel = ({
  userSummary,
  getExpensesService,
  deleteExpenseService,
}: UseExpensesPageModelProps) => {
  const navigate = useNavigate()
  const { t } = useTranslation()
  const { tripId } = useParams({ from: '/private/trips/$tripId/expenses' })
  const { errorHandler } = useErrorHandler()

  const [filter, setFilter] = useState<'all' | 'mine'>('all')
  const [selectedExpenseId, setSelectedExpenseId] = useState<string | null>(null)
  const [expenseToDelete, setExpenseToDelete] = useState<string | null>(null)

  const { tripSummary } = useGetTrip({ tripId })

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
    navigate({ to: '/trips/$tripId/expenses/add', params: { tripId } })
  }, [navigate, tripId])

  const openEditExpense = useCallback(
    (expenseId: string) => {
      navigate({ to: '/trips/$tripId/expenses/$expenseId/edit', params: { tripId, expenseId } })
    },
    [navigate, tripId],
  )

  const filteredExpenses =
    filter === 'mine' ? expenses.filter(e => e.assignments.some(a => a.userId === userSummary?.id)) : expenses

  const totalAmount = filteredExpenses.reduce((sum, e) => sum + e.totalAmount, 0)

  const currency = filteredExpenses[0]?.currency ?? 'BRL'

  const categoryTotals = filteredExpenses.reduce<Record<string, number>>((acc, e) => {
    acc[e.category] = (acc[e.category] ?? 0) + e.totalAmount
    return acc
  }, {})

  const participants = tripSummary?.participants ?? []

  const selectedExpense = selectedExpenseId ? (expenses.find(e => e.id === selectedExpenseId) ?? null) : null

  return {
    tripId,
    navigate,
    isExpensesLoading,
    expenses: filteredExpenses,
    filter,
    setFilter,
    totalAmount,
    currency,
    categoryTotals,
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

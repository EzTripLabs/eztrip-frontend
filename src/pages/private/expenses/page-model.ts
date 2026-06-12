import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQuery } from '@tanstack/react-query'
import { useNavigate, useParams } from '@tanstack/react-router'
import { useCallback, useState } from 'react'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { z } from 'zod'
import { useErrorHandler } from '@/hooks/helpers/use-error-handler'
import { usePermissions } from '@/hooks/helpers/use-permissions'
import type { DeleteExpenseService, GetExpensesService } from '@/services/expenses'
import type { GetParticipantBudgetService, SetParticipantBudgetService } from '@/services/participants'
import type { GetTripByIdService } from '@/services/trips'
import { QueryKeys } from '@/types/query-keys'
import type { BudgetSummary } from '@/types/trip-types'
import type { UserSummary } from '@/types/user-types'

export type ExpenseFilter = 'all' | 'mine' | 'private'

export type ExpenseSort = 'date-desc' | 'date-asc' | 'amount-desc' | 'amount-asc'

type UseExpensesPageModelProps = {
  userSummary: UserSummary | undefined
  getTripByIdService: GetTripByIdService
  getExpensesService: GetExpensesService
  deleteExpenseService: DeleteExpenseService
  setParticipantBudgetService: SetParticipantBudgetService
  getParticipantBudgetService: GetParticipantBudgetService
}

const budgetFormSchema = z.object({
  currency: z.string().min(1),
  amount: z
    .string()
    .min(1, { message: 'Amount must be greater than 0' })
    .refine(val => Number(val) > 0, { message: 'Amount must be greater than 0' })
    .refine(val => Number(val) <= 1000000, { message: 'Amount must be at most 1,000,000' })
    .transform(val => Number(val)),
})

type BudgetFormInput = z.input<typeof budgetFormSchema>
type BudgetFormOutput = z.output<typeof budgetFormSchema>

export const useExpensesPageModel = ({
  userSummary,
  getTripByIdService,
  getExpensesService,
  deleteExpenseService,
  setParticipantBudgetService,
  getParticipantBudgetService,
}: UseExpensesPageModelProps) => {
  const navigate = useNavigate()
  const { t } = useTranslation()
  const { tripId } = useParams({ from: '/private/trips/$tripId/expenses' })
  const { errorHandler } = useErrorHandler()
  const { hasPermission, canManageExpense } = usePermissions({ tripId })

  const [filter, setFilter] = useState<ExpenseFilter>('all')
  const [sort, setSort] = useState<ExpenseSort>('date-desc')
  const [selectedExpenseId, setSelectedExpenseId] = useState<string | null>(null)
  const [expenseToDelete, setExpenseToDelete] = useState<string | null>(null)

  const { data: tripSummary, isLoading: isTripLoading } = useQuery({
    queryKey: [QueryKeys.GetTripById, tripId],
    queryFn: ({ signal }) => getTripByIdService(tripId, signal),
    enabled: !!tripId,
  })

  const { data: expenses = [], isLoading: isExpensesLoading } = useQuery({
    queryKey: [QueryKeys.GetExpenses, tripId],
    queryFn: ({ signal }) => getExpensesService({ tripId }, signal),
    enabled: !!tripId,
  })

  const { data: budgetSummary } = useQuery({
    queryKey: [QueryKeys.GetMyBudget, tripId],
    queryFn: ({ signal }) => getParticipantBudgetService(tripId, signal),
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

  const sortedExpenses = [...filteredExpenses].sort((a, b) => {
    switch (sort) {
      case 'date-asc':
        return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
      case 'amount-desc':
        return b.totalAmount - a.totalAmount
      case 'amount-asc':
        return a.totalAmount - b.totalAmount
      default:
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    }
  })

  type CurrencyGroup = {
    currency: string
    totalAmount: number
    userShare: number
    categoryTotals: Record<string, number>
  }

  const currencyGroups = Object.values(
    filteredExpenses.reduce<Record<string, CurrencyGroup>>((acc, e) => {
      if (!acc[e.currency]) {
        acc[e.currency] = { currency: e.currency, totalAmount: 0, userShare: 0, categoryTotals: {} }
      }
      acc[e.currency].totalAmount += e.totalAmount
      const userShare = userSummary
        ? e.assignments.filter(a => a.userId === userSummary.id).reduce((sum, a) => sum + a.owedAmount, 0)
        : 0
      acc[e.currency].userShare += userShare
      acc[e.currency].categoryTotals[e.category] = (acc[e.currency].categoryTotals[e.category] ?? 0) + e.totalAmount
      return acc
    }, {}),
  )

  const [isBudgetDrawerOpen, setIsBudgetDrawerOpen] = useState(false)

  const budgetForm = useForm<BudgetFormInput, unknown, BudgetFormOutput>({
    resolver: zodResolver(budgetFormSchema),
    mode: 'onTouched',
    defaultValues: { currency: 'BRL', amount: '' },
  })

  const { mutate: saveBudget, isPending: isSavingBudget } = useMutation({
    mutationFn: (values: BudgetFormOutput) =>
      setParticipantBudgetService({ tripId, amount: values.amount, currency: values.currency }),
    onMutate(values, context) {
      const queryKey = [QueryKeys.GetMyBudget, tripId]

      context.client.cancelQueries({ queryKey })

      const previousData = context.client.getQueryData<BudgetSummary | null>(queryKey)

      context.client.setQueryData<BudgetSummary | null | undefined>(queryKey, oldData => {
        if (!oldData) {
          return null
        }

        return {
          ...oldData,
          amount: values.amount,
          currency: values.currency,
        }
      })

      return { queryKey, previousData }
    },
    onSuccess(_data, _values, _onMutateResult, context) {
      context.client.invalidateQueries({ queryKey: [QueryKeys.GetMyBudget, tripId] })
      toast.success(t('Budget saved successfully'))
      setIsBudgetDrawerOpen(false)
      budgetForm.reset()
    },
    onError(error, _, onMutateResult, context) {
      if (onMutateResult) {
        context.client.setQueryData(onMutateResult.queryKey, onMutateResult.previousData)
      }

      errorHandler(error)
    },
  })

  const handleBudgetSubmit = budgetForm.handleSubmit(values => saveBudget(values))

  const openBudgetDrawer = useCallback(() => {
    if (!hasPermission('Expenses.Add')) {
      return
    }

    budgetForm.reset(
      budgetSummary
        ? { currency: budgetSummary.currency, amount: budgetSummary.amount.toFixed(2) }
        : { currency: 'BRL', amount: '' },
    )
    setIsBudgetDrawerOpen(true)
  }, [budgetSummary, budgetForm, hasPermission])

  const participants = tripSummary?.participants ?? []

  const selectedExpense = selectedExpenseId ? (expenses.find(e => e.id === selectedExpenseId) ?? null) : null

  return {
    tripSummary,
    isTripLoading,
    isExpensesLoading,
    canAddExpense: hasPermission('Expenses.Add'),
    canManageExpense,
    expenses: sortedExpenses,
    filter,
    setFilter,
    sort,
    setSort,
    currencyGroups,
    budgetSummary,
    isBudgetDrawerOpen,
    setIsBudgetDrawerOpen,
    budgetForm,
    handleBudgetSubmit,
    isSavingBudget,
    isEditingBudget: !!budgetSummary,
    openBudgetDrawer,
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

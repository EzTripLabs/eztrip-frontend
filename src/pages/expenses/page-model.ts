import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQuery } from '@tanstack/react-query'
import { useNavigate, useParams } from '@tanstack/react-router'
import { useCallback, useState } from 'react'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { z } from 'zod'
import { useGetTrip } from '@/hooks/actions/use-get-trip'
import type {
  CreateExpenseService,
  DeleteExpenseService,
  GetExpensesService,
  UpdateExpenseService,
} from '@/services/expenses'
import { QueryKeys } from '@/types/query-keys'
import type { UserSummary } from '@/types/user-types'
import { useErrorHandler } from '@/utils/use-error-handler'

type UseExpensesPageModelProps = {
  userSummary: UserSummary | undefined
  getExpensesService: GetExpensesService
  createExpenseService: CreateExpenseService
  deleteExpenseService: DeleteExpenseService
  updateExpenseService: UpdateExpenseService
}

const expenseFormSchema = z.object({
  title: z.string().min(1, { message: 'Title is required' }).max(255),
  description: z.string().max(500),
  category: z.string().min(1, { message: 'Category is required' }),
  totalAmount: z
    .string()
    .min(1, { message: 'Amount must be greater than 0' })
    .refine(val => Number(val.replace(',', '.')) > 0, { message: 'Amount must be greater than 0' }),
  currency: z.string().min(1),
  participantIds: z.array(z.string()).min(1, { message: 'Select at least one participant' }),
})

type ExpenseFormValues = z.infer<typeof expenseFormSchema>

export const useExpensesPageModel = ({
  userSummary,
  getExpensesService,
  createExpenseService,
  deleteExpenseService,
  updateExpenseService,
}: UseExpensesPageModelProps) => {
  const navigate = useNavigate()
  const { t } = useTranslation()
  const { tripId } = useParams({ from: '/private/trips/$tripId/expenses' })
  const { errorHandler } = useErrorHandler()

  const [filter, setFilter] = useState<'all' | 'mine'>('all')
  const [isAddingExpense, setIsAddingExpense] = useState(false)
  const [editingExpenseId, setEditingExpenseId] = useState<string | null>(null)
  const [selectedExpenseId, setSelectedExpenseId] = useState<string | null>(null)
  const [expenseToDelete, setExpenseToDelete] = useState<string | null>(null)

  const { tripSummary } = useGetTrip({ tripId })

  const { data: expenses = [], isLoading: isExpensesLoading } = useQuery({
    queryKey: [QueryKeys.GetExpenses, tripId],
    queryFn: ({ signal }) => getExpensesService({ tripId }, signal),
    enabled: !!tripId,
  })

  const form = useForm<ExpenseFormValues>({
    resolver: zodResolver(expenseFormSchema),
    mode: 'onTouched',
    defaultValues: {
      title: '',
      description: '',
      category: '',
      totalAmount: '',
      currency: 'BRL',
      participantIds: [],
    },
  })

  const { mutateAsync: createExpense, isPending: isCreatingExpense } = useMutation({
    mutationFn: createExpenseService,
    onSuccess(_data, _variables, _onMutateResult, context) {
      context.client.invalidateQueries({ queryKey: [QueryKeys.GetExpenses, tripId] })
      toast.success(t('Expense added successfully'))
      form.reset()
      setIsAddingExpense(false)
    },
    onError: errorHandler,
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

  const { mutateAsync: updateExpense, isPending: isUpdatingExpense } = useMutation({
    mutationFn: updateExpenseService,
    onSuccess(_data, _variables, _onMutateResult, context) {
      context.client.invalidateQueries({ queryKey: [QueryKeys.GetExpenses, tripId] })
      toast.success(t('Expense updated successfully'))
      form.reset()
      setIsAddingExpense(false)
      setEditingExpenseId(null)
    },
    onError: errorHandler,
  })

  const handleDeleteExpense = useCallback(async () => {
    if (!expenseToDelete) {
      return
    }

    await deleteExpense({ tripId, expenseId: expenseToDelete })
  }, [deleteExpense, tripId, expenseToDelete])

  const handleSubmitExpense = form.handleSubmit(async values => {
    const commonFields = {
      tripId,
      title: values.title,
      description: values.description ?? '',
      category: values.category,
      totalAmount: Number(values.totalAmount.replace(',', '.')),
      currency: values.currency,
    }

    if (editingExpenseId) {
      const expense = expenses.find(e => e.id === editingExpenseId)
      await updateExpense({
        ...commonFields,
        expenseId: editingExpenseId,
        paidByUserId: expense?.paidByUserId ?? userSummary?.id ?? '',
        participantIds: values.participantIds,
      })
    } else {
      await createExpense({
        ...commonFields,
        participantIds: values.participantIds,
      })
    }
  })

  const openAddExpense = useCallback(() => {
    form.reset({
      title: '',
      description: '',
      category: '',
      totalAmount: '',
      currency: 'BRL',
      participantIds: [],
    })
    setEditingExpenseId(null)
    setIsAddingExpense(true)
  }, [form])

  const openEditExpense = useCallback(
    (expenseId: string) => {
      const expense = expenses.find(e => e.id === expenseId)
      if (!expense) {
        return
      }
      form.reset({
        title: expense.title,
        description: expense.description ?? '',
        category: expense.category,
        totalAmount: expense.totalAmount.toFixed(2).replace('.', ','),
        currency: expense.currency,
        participantIds: expense.assignments.map(a => a.userId),
      })
      setEditingExpenseId(expenseId)
      setIsAddingExpense(true)
    },
    [expenses, form],
  )

  const closeAddExpense = useCallback(() => {
    setIsAddingExpense(false)
    setEditingExpenseId(null)
  }, [])

  const selectedParticipantIds: string[] = form.watch('participantIds')

  const toggleParticipant = useCallback(
    (userId: string) => {
      const current = form.getValues('participantIds')
      if (current.includes(userId)) {
        form.setValue(
          'participantIds',
          current.filter(id => id !== userId),
          { shouldValidate: true },
        )
      } else {
        form.setValue('participantIds', [...current, userId], { shouldValidate: true })
      }
    },
    [form],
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
    isAddingExpense,
    openAddExpense,
    closeAddExpense,
    register: form.register,
    control: form.control,
    errors: form.formState.errors,
    handleSubmitExpense,
    isCreatingExpense,
    selectedParticipantIds,
    toggleParticipant,
    participants,
    expenseToDelete,
    setExpenseToDelete,
    handleDeleteExpense,
    isDeletingExpense,
    editingExpenseId,
    openEditExpense,
    isUpdatingExpense,
    selectedExpense,
    setSelectedExpenseId,
  }
}

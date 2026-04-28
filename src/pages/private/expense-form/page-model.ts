import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQuery } from '@tanstack/react-query'
import { useNavigate, useParams } from '@tanstack/react-router'
import { useCallback, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { z } from 'zod'
import { useErrorHandler } from '@/hooks/helpers/use-error-handler'
import { usePermissions } from '@/hooks/helpers/use-permissions'
import type { AddExpenseService, GetExpensesService, UpdateExpenseService } from '@/services/expenses'
import type { GetTripByIdService } from '@/services/trips'
import { QueryKeys } from '@/types/query-keys'
import type { UserSummary } from '@/types/user-types'

type UseExpenseFormPageModelProps = {
  userSummary: UserSummary | undefined
  getTripByIdService: GetTripByIdService
  getExpensesService: GetExpensesService
  addExpenseService: AddExpenseService
  updateExpenseService: UpdateExpenseService
}

const expenseFormSchema = z.object({
  title: z
    .string()
    .min(1, { message: 'Title is required' })
    .max(200, { message: 'Title must not exceed 200 characters' }),
  description: z.string().max(200, { message: 'Description must not exceed 200 characters' }),
  category: z.string().min(1, { message: 'Category is required' }),
  totalAmount: z
    .string()
    .min(1, { message: 'Amount must be greater than 0' })
    .refine(val => Number(val) > 0, { message: 'Amount must be greater than 0' })
    .refine(val => Number(val) <= 1000000, { message: 'Amount must be at most 1,000,000' })
    .transform(val => Number(val)),
  currency: z.string().min(1),
  participantIds: z.array(z.string()).min(1, { message: 'Select at least one participant' }),
})

type ExpenseFormInput = z.input<typeof expenseFormSchema>
type ExpenseFormOutput = z.output<typeof expenseFormSchema>

export const useExpenseFormPageModel = ({
  userSummary,
  getTripByIdService,
  getExpensesService,
  addExpenseService,
  updateExpenseService,
}: UseExpenseFormPageModelProps) => {
  const navigate = useNavigate()
  const { t } = useTranslation()
  const params = useParams({ strict: false }) as { tripId: string; expenseId?: string }
  const { tripId, expenseId } = params
  const { errorHandler } = useErrorHandler()
  const { hasPermission, canManageExpense } = usePermissions({ tripId })

  const isEditMode = !!expenseId

  const { data: tripSummary, isLoading: isTripLoading } = useQuery({
    queryKey: [QueryKeys.GetTripById, tripId],
    queryFn: ({ signal }) => getTripByIdService(tripId, signal),
    enabled: !!tripId,
  })

  const { data: expenses = [], isLoading: isExpenseLoading } = useQuery({
    queryKey: [QueryKeys.GetExpenses, tripId],
    queryFn: ({ signal }) => getExpensesService({ tripId }, signal),
    enabled: !!tripId && isEditMode,
  })

  const editingExpense = isEditMode ? (expenses.find(e => e.id === expenseId) ?? null) : null

  const form = useForm<ExpenseFormInput, unknown, ExpenseFormOutput>({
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

  useEffect(() => {
    if (editingExpense) {
      form.reset({
        title: editingExpense.title,
        description: editingExpense.description ?? '',
        category: editingExpense.category,
        totalAmount: editingExpense.totalAmount.toFixed(2),
        currency: editingExpense.currency,
        participantIds: editingExpense.assignments.map(a => a.userId),
      })
    }
  }, [editingExpense, form])

  const { mutateAsync: addExpense, isPending: isAddingExpense } = useMutation({
    mutationFn: addExpenseService,
    onSuccess(_data, _variables, _onMutateResult, context) {
      context.client.invalidateQueries({ queryKey: [QueryKeys.GetExpenses, tripId] })
      toast.success(t('Expense added successfully'))
      navigate({ to: '/trips/$tripId/expenses', params: { tripId } })
    },
    onError: errorHandler,
  })

  const { mutateAsync: updateExpense, isPending: isUpdatingExpense } = useMutation({
    mutationFn: updateExpenseService,
    onSuccess(_data, _variables, _onMutateResult, context) {
      context.client.invalidateQueries({ queryKey: [QueryKeys.GetExpenses, tripId] })
      toast.success(t('Expense updated successfully'))
      navigate({ to: '/trips/$tripId/expenses', params: { tripId } })
    },
    onError: errorHandler,
  })

  const handleSubmitExpense = form.handleSubmit(async values => {
    const commonFields = {
      tripId,
      title: values.title,
      description: values.description,
      category: values.category,
      totalAmount: values.totalAmount,
      currency: values.currency,
    }

    if (isEditMode && expenseId) {
      await updateExpense({
        ...commonFields,
        expenseId,
        paidByUserId: editingExpense?.paidByUserId ?? userSummary?.id ?? '',
        participantIds: values.participantIds,
      })
    } else {
      await addExpense({
        ...commonFields,
        participantIds: values.participantIds,
      })
    }
  })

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

  const participants = tripSummary?.participants ?? []

  return {
    tripSummary,
    isTripLoading,
    isEditMode,
    register: form.register,
    control: form.control,
    errors: form.formState.errors,
    handleSubmitExpense,
    isAddingExpense,
    isUpdatingExpense,
    isExpenseLoading,
    participants,
    selectedParticipantIds,
    toggleParticipant,
    lockedParticipantId: editingExpense?.paidByUserId ?? null,
    navigate,
    canManageExpense: canManageExpense(editingExpense?.paidByUserId),
    canAddExpense: hasPermission('Expenses.Add'),
  }
}

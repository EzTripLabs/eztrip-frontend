import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useNavigate, useParams, useSearch } from '@tanstack/react-router'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { z } from 'zod'
import { useErrorHandler } from '@/hooks/helpers/use-error-handler'
import { usePermissions } from '@/hooks/helpers/use-permissions'
import type { GetEventsService } from '@/services/event'
import type {
  AddExpenseFromEventService,
  AddExpenseService,
  GetExpensesService,
  UpdateExpenseService,
} from '@/services/expenses'
import type { GetTripByIdService } from '@/services/trips'
import type { EventSummary } from '@/types/event-types'
import type { ParticipantSummary } from '@/types/participant-types'
import { QueryKeys } from '@/types/query-keys'
import type { UserSummary } from '@/types/user-types'

type UseExpenseFormPageModelProps = {
  userSummary: UserSummary | undefined
  getTripByIdService: GetTripByIdService
  getExpensesService: GetExpensesService
  getEventsService: GetEventsService
  addExpenseService: AddExpenseService
  addExpenseFromEventService: AddExpenseFromEventService
  updateExpenseService: UpdateExpenseService
}

const buildExpenseFormSchema = (isEditMode: boolean, hasLinkedEvent: boolean) =>
  z.object({
    title:
      !isEditMode && hasLinkedEvent
        ? z.string().max(200, { message: 'Title must not exceed 200 characters' })
        : z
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

const expenseFormSchema = buildExpenseFormSchema(false, false)
type ExpenseFormInput = z.input<typeof expenseFormSchema>
type ExpenseFormOutput = z.output<typeof expenseFormSchema>

export const useExpenseFormPageModel = ({
  userSummary,
  getTripByIdService,
  getExpensesService,
  getEventsService,
  addExpenseService,
  addExpenseFromEventService,
  updateExpenseService,
}: UseExpenseFormPageModelProps) => {
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  const { t } = useTranslation()
  const params = useParams({ strict: false }) as { tripId: string; expenseId?: string }
  const { eventId } = useSearch({ strict: false }) as { eventId?: string }
  const { tripId, expenseId } = params
  const { errorHandler } = useErrorHandler()
  const { hasPermission, canManageExpense } = usePermissions({ tripId })

  const isEditMode = !!expenseId
  const [linkedEventId, setLinkedEventId] = useState<string | null>(eventId ?? null)
  const [isEventPickerOpen, setIsEventPickerOpen] = useState(false)
  const [eventSearch, setEventSearch] = useState('')
  const hasLinkedEvent = !!linkedEventId && !isEditMode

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

  const {
    data: tripEvents = [],
    isLoading: isEventLoading,
  } = useQuery({
    queryKey: [QueryKeys.GetEvents, tripId],
    queryFn: ({ signal }) => getEventsService(tripId, signal),
    enabled: !!tripId && !isEditMode,
  })

  const editingExpense = isEditMode ? (expenses.find(e => e.id === expenseId) ?? null) : null
  const linkedEvent = hasLinkedEvent ? (tripEvents.find(event => event.id === linkedEventId) ?? null) : null
  const navigateToExpenses = useCallback(() => {
    return navigate({
      to: '/trips/$tripId/expenses',
      params: { tripId },
      from: isEditMode ? '/trips/$tripId/expenses/$expenseId/edit' : '/trips/$tripId/expenses/add',
      replace: true,
    })
  }, [isEditMode, navigate, tripId])

  const filteredEvents = useMemo(() => {
    const search = eventSearch.trim().toLowerCase()

    if (!search) {
      return tripEvents
    }

    return tripEvents.filter(event => event.name.toLowerCase().includes(search))
  }, [eventSearch, tripEvents])

  const form = useForm<ExpenseFormInput, unknown, ExpenseFormOutput>({
    resolver: zodResolver(buildExpenseFormSchema(isEditMode, hasLinkedEvent)),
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
    },
    onError: errorHandler,
  })

  const { mutateAsync: addExpenseFromEvent, isPending: isAddingExpenseFromEvent } = useMutation({
    mutationFn: addExpenseFromEventService,
    onError: errorHandler,
  })

  const { mutateAsync: updateExpense, isPending: isUpdatingExpense } = useMutation({
    mutationFn: updateExpenseService,
    onSuccess(_data, _variables, _onMutateResult, context) {
      context.client.invalidateQueries({ queryKey: [QueryKeys.GetExpenses, tripId] })
      toast.success(t('Expense updated successfully'))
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
      await navigateToExpenses()
    } else if (hasLinkedEvent && linkedEvent) {
      const { expenseId: createdExpenseId } = await addExpenseFromEvent({
        ...commonFields,
        eventId: linkedEvent.id,
        title: values.title.trim() || null,
        description: values.description.trim() || null,
      })

      if (!hasSameParticipants(values.participantIds, linkedEvent.participantsIds)) {
        await updateExpenseService({
          ...commonFields,
          expenseId: createdExpenseId,
          paidByUserId: userSummary?.id ?? '',
          participantIds: values.participantIds,
        })
      }

      await queryClient.invalidateQueries({ queryKey: [QueryKeys.GetExpenses, tripId] })
      toast.success(t('Expense added successfully'))
      await navigateToExpenses()
    } else {
      await addExpense({
        ...commonFields,
        participantIds: values.participantIds,
      })
      await navigateToExpenses()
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

  const handleLinkEvent = useCallback(
    (event: EventSummary) => {
      setLinkedEventId(event.id)
      form.setValue('participantIds', event.participantsIds, { shouldValidate: true })
      setIsEventPickerOpen(false)
      setEventSearch('')
    },
    [form],
  )

  const handleClearLinkedEvent = useCallback(() => {
    setLinkedEventId(null)
    setEventSearch('')
  }, [])

  const participants = tripSummary?.participants ?? []

  return {
    tripSummary,
    isTripLoading,
    isEventLoading,
    isEditMode,
    hasLinkedEvent,
    register: form.register,
    control: form.control,
    errors: form.formState.errors,
    handleSubmitExpense,
    isAddingExpense,
    isAddingExpenseFromEvent,
    isUpdatingExpense,
    isExpenseLoading,
    participants,
    selectedParticipantIds,
    toggleParticipant,
    lockedParticipantId: editingExpense?.paidByUserId ?? null,
    navigate,
    canManageExpense: canManageExpense(editingExpense?.paidByUserId),
    canAddExpense: hasPermission('Expenses.Add'),
    linkedEvent,
    tripEvents: filteredEvents,
    isEventPickerOpen,
    setIsEventPickerOpen,
    eventSearch,
    setEventSearch,
    handleLinkEvent,
    handleClearLinkedEvent,
  }
}

const hasSameParticipants = (participantIds: string[], eventParticipantIds: string[]) => {
  if (participantIds.length !== eventParticipantIds.length) {
    return false
  }

  const eventParticipantsSet = new Set(eventParticipantIds)

  return participantIds.every(participantId => eventParticipantsSet.has(participantId))
}

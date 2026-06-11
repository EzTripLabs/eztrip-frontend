import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useNavigate, useParams } from '@tanstack/react-router'
import { useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { useErrorHandler } from '@/hooks/helpers/use-error-handler'
import { usePermissions } from '@/hooks/helpers/use-permissions'
import { markPendingLocalDeletion } from '@/real-time-handlers/events/event-deleted-handler'
import type {
  AddEventParticipantsService,
  DeleteEventService,
  GetEventByIdService,
  RemoveEventParticipantService,
} from '@/services/event'
import type { GetExpensesService } from '@/services/expenses'
import type { GetTripByIdService } from '@/services/trips'
import { useAuthStore } from '@/stores/auth-store'
import type { EventSummary, EventWithStatus } from '@/types/event-types'
import { QueryKeys } from '@/types/query-keys'
import { getEventStatus } from '../events/event-form-utils'

type UseEventDetailPageModelProps = {
  getTripByIdService: GetTripByIdService
  getEventByIdService: GetEventByIdService
  getExpensesService: GetExpensesService
  deleteEventService: DeleteEventService
  addEventParticipantsService: AddEventParticipantsService
  removeEventParticipantService: RemoveEventParticipantService
}

export const useEventDetailPageModel = ({
  getTripByIdService,
  getEventByIdService,
  getExpensesService,
  deleteEventService,
  addEventParticipantsService,
  removeEventParticipantService,
}: UseEventDetailPageModelProps) => {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { tripId, eventId } = useParams({ from: '/private/trips/$tripId/events/$eventId' })
  const { errorHandler } = useErrorHandler()
  const queryClient = useQueryClient()
  const { canManageEvent } = usePermissions({ tripId })
  const currentUserId = useAuthStore(state => state.userSummary?.id)
  const [isParticipantsExpanded, setIsParticipantsExpanded] = useState(true)
  const [isExpensesExpanded, setIsExpensesExpanded] = useState(true)

  const detailQueryKey = [QueryKeys.GetEventById, eventId]

  const { data: tripSummary, isLoading: isTripLoading } = useQuery({
    queryKey: [QueryKeys.GetTripById, tripId],
    queryFn: ({ signal }) => getTripByIdService(tripId, signal),
    enabled: !!tripId,
  })

  const participants = tripSummary?.participants ?? []

  const {
    data: eventDetail,
    isLoading: isDetailLoading,
    isError,
    error,
  } = useQuery({
    queryKey: detailQueryKey,
    queryFn: ({ signal }) => getEventByIdService(tripId, eventId, signal),
    enabled: !!tripId && !!eventId,
    retry: false,
    staleTime: 0,
    refetchOnMount: 'always',
  })

  const { data: expenses = [] } = useQuery({
    queryKey: [QueryKeys.GetExpenses, tripId],
    queryFn: ({ signal }) => getExpensesService({ tripId }, signal),
    enabled: !!tripId,
  })

  // 404 (Event not found) / 403 (não participante) → notifica e volta pra lista.
  useEffect(() => {
    if (isError) {
      errorHandler(error)
      navigate({ to: '/trips/$tripId/events', params: { tripId }, replace: true })
    }
  }, [isError, error, errorHandler, navigate, tripId])

  // Status é derivado na hora (vivo). Participantes e despesas vêm do payload.
  const event = useMemo<EventWithStatus | null>(() => {
    if (!eventDetail) {
      return null
    }
    return { ...eventDetail, status: getEventStatus(eventDetail) }
  }, [eventDetail])

  const eventExpenses = expenses.filter(e => eventDetail?.expensesIds.includes(e.id)) ?? []

  const totalExpenses = useMemo(() => expenses.reduce((sum, e) => sum + e.totalAmount, 0), [expenses])

  const canManage = !!event && canManageEvent(event.createdBy ?? '')
  const isCurrentUserParticipant = !!currentUserId && !!event?.participantsIds.includes(currentUserId)

  // Invalida tanto o detalhe quanto a lista, mantendo as duas telas em sincronia.
  const invalidateEventQueries = () => {
    queryClient.invalidateQueries({ queryKey: detailQueryKey })
    queryClient.invalidateQueries({ queryKey: [QueryKeys.GetEvents, tripId] })
  }

  const { mutate: deleteEvent, isPending: isDeleting } = useMutation({
    mutationFn: () => {
      if (!event) {
        throw new Error('No event selected for deletion')
      }
      return deleteEventService(tripId, event.id)
    },
    onMutate: () => {
      markPendingLocalDeletion(eventId)
    },
    onSuccess() {
      queryClient.invalidateQueries({ queryKey: [QueryKeys.GetEvents, tripId] })
      toast.success(t('Event removed successfully'))
      navigate({ to: '/trips/$tripId/events', params: { tripId }, replace: true })
    },
    onError(error) {
      errorHandler(error)
    },
  })

  // Atualiza otimisticamente o participantsIds do evento no cache do detalhe.
  const patchParticipantsInCache = (updater: (ids: string[]) => string[]) =>
    queryClient.setQueryData<EventSummary>(detailQueryKey, old =>
      old ? { ...old, participantsIds: updater(old.participantsIds) } : old,
    )

  const { mutate: joinEvent, isPending: isJoiningEvent } = useMutation({
    mutationFn: () => addEventParticipantsService(tripId, eventId, { userIds: [currentUserId ?? ''] }),
    onMutate: async () => {
      await queryClient.cancelQueries({ queryKey: detailQueryKey })
      const previous = queryClient.getQueryData<EventSummary>(detailQueryKey)

      if (currentUserId) {
        patchParticipantsInCache(ids => (ids.includes(currentUserId) ? ids : [...ids, currentUserId]))
      }

      return { previous }
    },
    onError(error, _variables, context) {
      if (context?.previous) {
        queryClient.setQueryData(detailQueryKey, context.previous)
      }
      errorHandler(error)
    },
    onSettled() {
      invalidateEventQueries()
    },
  })

  const { mutate: leaveEvent, isPending: isLeavingEvent } = useMutation({
    mutationFn: () => removeEventParticipantService(tripId, eventId, currentUserId ?? ''),
    onMutate: async () => {
      await queryClient.cancelQueries({ queryKey: detailQueryKey })
      const previous = queryClient.getQueryData<EventSummary>(detailQueryKey)

      if (currentUserId) {
        patchParticipantsInCache(ids => ids.filter(id => id !== currentUserId))
      }

      return { previous }
    },
    onError(error, _variables, context) {
      if (context?.previous) {
        queryClient.setQueryData(detailQueryKey, context.previous)
      }
      errorHandler(error)
    },
    onSettled() {
      invalidateEventQueries()
    },
  })

  return {
    tripId,
    event,
    eventExpenses,
    participants,
    canManage,
    isCurrentUserParticipant,
    isLoading: isDetailLoading || isTripLoading,
    deleteEvent,
    isDeleting,
    joinEvent,
    leaveEvent,
    isJoiningEvent,
    isLeavingEvent,
    isParticipantsExpanded,
    setIsParticipantsExpanded,
    isExpensesExpanded,
    setIsExpensesExpanded,
    totalExpenses,
  }
}

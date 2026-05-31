import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useNavigate, useParams } from '@tanstack/react-router'
import { useEffect, useMemo, useState } from 'react'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { useErrorHandler } from '@/hooks/helpers/use-error-handler'
import { usePermissions } from '@/hooks/helpers/use-permissions'
import type {
  AddEventParticipantsService,
  DeleteEventService,
  GetEventByIdService,
  RemoveEventParticipantService,
  UpdateEventService,
} from '@/services/event'
import type { GetTripByIdService } from '@/services/trips'
import { useAuthStore } from '@/stores/auth-store'
import type { EventDetail, EventWithStatus } from '@/types/event-types'
import { QueryKeys } from '@/types/query-keys'
import {
  buildRequestBody,
  EMPTY_EVENT_FORM,
  type EventFormValues,
  eventFormSchema,
  getEventStatus,
  mapEventToFormValues,
} from '../events/event-form-utils'

type UseEventDetailPageModelProps = {
  getTripByIdService: GetTripByIdService
  getEventByIdService: GetEventByIdService
  updateEventService: UpdateEventService
  deleteEventService: DeleteEventService
  addEventParticipantsService: AddEventParticipantsService
  removeEventParticipantService: RemoveEventParticipantService
}

export const useEventDetailPageModel = ({
  getTripByIdService,
  getEventByIdService,
  updateEventService,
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

  const detailQueryKey = [QueryKeys.GetEventById, eventId]

  const { data: tripSummary, isLoading: isTripLoading } = useQuery({
    queryKey: [QueryKeys.GetTripById, tripId],
    queryFn: ({ signal }) => getTripByIdService(tripId, signal),
    enabled: !!tripId,
  })

  const participants = tripSummary?.participants ?? []

  // Busca dedicada do evento + despesas vinculadas (GET /events/{eventId}).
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
    // O staleTime global é 15min. Como o detalhe inclui dados que mudam fora desta tela
    // (ex: vincular uma despesa ao evento na tela de gastos), forçamos a revalidação a cada
    // vez que a página é montada — assim ao voltar pro evento sempre buscamos o estado atual.
    staleTime: 0,
    refetchOnMount: 'always',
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
    if (!eventDetail?.event) {
      return null
    }
    return { ...eventDetail.event, status: getEventStatus(eventDetail.event) }
  }, [eventDetail])

  const expenses = eventDetail?.expenses ?? []

  const canManage = !!event && canManageEvent(event.createdBy)
  const isCurrentUserParticipant = !!currentUserId && !!event?.participantsIds.includes(currentUserId)

  const [isEditDrawerOpen, setIsEditDrawerOpen] = useState(false)

  const form = useForm<EventFormValues>({
    resolver: zodResolver(eventFormSchema),
    mode: 'onTouched',
    defaultValues: EMPTY_EVENT_FORM,
  })

  const openEditDrawer = () => {
    if (!event || !canManage) {
      return
    }
    form.reset(mapEventToFormValues(event))
    setIsEditDrawerOpen(true)
  }

  // Invalida tanto o detalhe quanto a lista, mantendo as duas telas em sincronia.
  const invalidateEventQueries = () => {
    queryClient.invalidateQueries({ queryKey: detailQueryKey })
    queryClient.invalidateQueries({ queryKey: [QueryKeys.GetEvents, tripId] })
  }

  const { mutate: updateEvent, isPending: isUpdating } = useMutation({
    mutationFn: (values: EventFormValues) => {
      if (!event) {
        throw new Error('No event selected for editing')
      }
      return updateEventService(tripId, event.id, buildRequestBody(values))
    },
    onSuccess() {
      invalidateEventQueries()
      toast.success(t('Event updated successfully'))
      setIsEditDrawerOpen(false)
    },
    onError(error) {
      errorHandler(error)
    },
  })

  const handleEditSubmit = form.handleSubmit(values => updateEvent(values))

  const { mutate: deleteEvent, isPending: isDeleting } = useMutation({
    mutationFn: () => {
      if (!event) {
        throw new Error('No event selected for deletion')
      }
      return deleteEventService(tripId, event.id)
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
    queryClient.setQueryData<EventDetail>(detailQueryKey, old =>
      old ? { ...old, event: { ...old.event, participantsIds: updater(old.event.participantsIds) } } : old,
    )

  const { mutate: joinEvent, isPending: isJoiningEvent } = useMutation({
    mutationFn: () => addEventParticipantsService(tripId, eventId, { userIds: [currentUserId ?? ''] }),
    onMutate: async () => {
      await queryClient.cancelQueries({ queryKey: detailQueryKey })
      const previous = queryClient.getQueryData<EventDetail>(detailQueryKey)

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
    onSuccess() {
      toast.success(t('You joined the event'))
    },
  })

  const { mutate: leaveEvent, isPending: isLeavingEvent } = useMutation({
    mutationFn: () => removeEventParticipantService(tripId, eventId, currentUserId ?? ''),
    onMutate: async () => {
      await queryClient.cancelQueries({ queryKey: detailQueryKey })
      const previous = queryClient.getQueryData<EventDetail>(detailQueryKey)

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
    onSuccess() {
      toast.success(t('You left the event'))
    },
  })

  return {
    tripId,
    event,
    expenses,
    participants,
    canManage,
    isCurrentUserParticipant,
    isLoading: isDetailLoading || isTripLoading,
    tripStartAt: tripSummary?.startAt,
    tripEndAt: tripSummary?.endAt,
    form,
    isEditDrawerOpen,
    setIsEditDrawerOpen,
    openEditDrawer,
    handleEditSubmit,
    isUpdating,
    deleteEvent,
    isDeleting,
    joinEvent,
    leaveEvent,
    isJoiningEvent,
    isLeavingEvent,
  }
}

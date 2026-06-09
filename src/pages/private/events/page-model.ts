import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useNavigate, useParams, useSearch } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { useErrorHandler } from '@/hooks/helpers/use-error-handler'
import { usePermissions } from '@/hooks/helpers/use-permissions'
import type {
  AddEventParticipantsService,
  DeleteEventService,
  GenerateEventsRequest,
  GenerateEventsService,
  GetEventsService,
  RemoveEventParticipantService,
} from '@/services/event'
import type { GetTripByIdService } from '@/services/trips'
import { useAuthStore } from '@/stores/auth-store'
import {
  type EventStatus,
  type EventSummary,
  type EventsGroupedByDate as EventsGroupedByDay,
  type EventWithStatus,
} from '@/types/event-types'
import { QueryKeys } from '@/types/query-keys'

type UseEventsPageModelProps = {
  getTripByIdService: GetTripByIdService
  getEventsService: GetEventsService
  generateEventsService: GenerateEventsService
  deleteEventService: DeleteEventService
  addEventParticipantsService: AddEventParticipantsService
  removeEventParticipantService: RemoveEventParticipantService
}

const getEventStatus = (event: EventSummary, now: number): EventStatus => {
  const startTime = new Date(event.startAt).getTime()
  const endTime = event.endAt ? new Date(event.endAt).getTime() : startTime

  if (endTime < now) {
    return 'past'
  }
  if (startTime <= now && now <= endTime) {
    return 'ongoing'
  }
  return 'upcoming'
}

const enrichEventsWithStatus = (events: EventSummary[]): EventWithStatus[] => {
  const now = Date.now()
  const sorted = [...events].sort((a, b) => new Date(a.startAt).getTime() - new Date(b.startAt).getTime())
  return sorted.map(event => ({ ...event, status: getEventStatus(event, now) }))
}

const groupEventsByDay = (events: EventWithStatus[]): EventsGroupedByDay[] => {
  const groups = new Map<string, EventsGroupedByDay>()
  for (const event of events) {
    const dateKey = event.startAt.split('T')[0]
    const existing = groups.get(dateKey)
    if (existing) {
      existing.events.push(event)
    } else {
      groups.set(dateKey, { date: event.startAt, events: [event] })
    }
  }
  return [...groups.values()].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
}

export const useEventsPageModel = ({
  getTripByIdService,
  getEventsService,
  generateEventsService,
  deleteEventService,
  addEventParticipantsService,
  removeEventParticipantService,
}: UseEventsPageModelProps) => {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { tripId } = useParams({ from: '/private/trips/$tripId/events' })
  const { drawer: autoOpenDrawer } = useSearch({ from: '/private/trips/$tripId/events' })
  const { errorHandler } = useErrorHandler()
  const queryClient = useQueryClient()
  const { hasPermission, canManageEvent } = usePermissions({ tripId })
  const currentUserId = useAuthStore(state => state.userSummary?.id)

  const canAddEvent = hasPermission('Events.Add')

  const { data: tripSummary, isLoading: isTripLoading } = useQuery({
    queryKey: [QueryKeys.GetTripById, tripId],
    queryFn: ({ signal }) => getTripByIdService(tripId, signal),
    enabled: !!tripId,
  })

  const participants = tripSummary?.participants ?? []

  const [isGenerateDrawerOpen, setIsGenerateDrawerOpen] = useState(false)

  const { data: events, isLoading: isEventsLoading } = useQuery({
    queryKey: [QueryKeys.GetEvents, tripId],
    queryFn: ({ signal }) => getEventsService(tripId, signal),
    enabled: !!tripId,
  })

  const { mutate: generateEvents, isPending: isGenerating } = useMutation({
    mutationFn: (body: GenerateEventsRequest) => generateEventsService(tripId, body),
    onSuccess() {
      queryClient.invalidateQueries({ queryKey: [QueryKeys.GetEvents, tripId] })
      toast.success(t('Events generated successfully'))
      setIsGenerateDrawerOpen(false)
    },
    onError(error) {
      errorHandler(error)
    },
  })

  const { mutate: deleteEvent } = useMutation({
    mutationFn: (eventId: string) => deleteEventService(tripId, eventId),
    onSuccess() {
      queryClient.invalidateQueries({ queryKey: [QueryKeys.GetEvents, tripId] })
      toast.success(t('Event removed successfully'))
    },
    onError(error) {
      errorHandler(error)
    },
  })

  const { mutate: joinEvent, isPending: isJoiningEvent } = useMutation({
    mutationFn: (eventId: string) => addEventParticipantsService(tripId, eventId, { userIds: [currentUserId ?? ''] }),
    onMutate: async eventId => {
      await queryClient.cancelQueries({ queryKey: [QueryKeys.GetEvents, tripId] })
      const previous = queryClient.getQueryData<EventSummary[]>([QueryKeys.GetEvents, tripId])

      if (currentUserId) {
        queryClient.setQueryData<EventSummary[]>([QueryKeys.GetEvents, tripId], old =>
          old?.map(event =>
            event.id === eventId && !event.participantsIds.includes(currentUserId)
              ? { ...event, participantsIds: [...event.participantsIds, currentUserId] }
              : event,
          ),
        )
      }

      return { previous }
    },
    onError(error, _eventId, context) {
      if (context?.previous) {
        queryClient.setQueryData([QueryKeys.GetEvents, tripId], context.previous)
      }
      errorHandler(error)
    },
    onSettled() {
      queryClient.invalidateQueries({ queryKey: [QueryKeys.GetEvents, tripId] })
    },
    onSuccess() {
      toast.success(t('You joined the event'))
    },
  })

  const { mutate: leaveEvent, isPending: isLeavingEvent } = useMutation({
    mutationFn: (eventId: string) => removeEventParticipantService(tripId, eventId, currentUserId ?? ''),
    onMutate: async eventId => {
      await queryClient.cancelQueries({ queryKey: [QueryKeys.GetEvents, tripId] })
      const previous = queryClient.getQueryData<EventSummary[]>([QueryKeys.GetEvents, tripId])

      if (currentUserId) {
        queryClient.setQueryData<EventSummary[]>([QueryKeys.GetEvents, tripId], old =>
          old?.map(event =>
            event.id === eventId
              ? { ...event, participantsIds: event.participantsIds.filter(id => id !== currentUserId) }
              : event,
          ),
        )
      }

      return { previous }
    },
    onError(error, _eventId, context) {
      if (context?.previous) {
        queryClient.setQueryData([QueryKeys.GetEvents, tripId], context.previous)
      }
      errorHandler(error)
    },
    onSettled() {
      queryClient.invalidateQueries({ queryKey: [QueryKeys.GetEvents, tripId] })
    },
    onSuccess() {
      toast.success(t('You left the event'))
    },
  })

  // Auto-abre o drawer correto quando a rota recebe ?drawer=add ou ?drawer=generate.
  // Usado pelos CTAs do TripFeedHeroCard / TripFeedCard na tela inicial da viagem,
  // que navegam pra cá e querem que o drawer já apareça aberto (sem clique extra).
  //
  // Importante: só agimos quando `canAddEvent` é true. Enquanto as permissões ainda
  // estão carregando (cache frio / acesso direto), `canAddEvent` é false — nesse caso
  // saímos cedo SEM limpar a URL, pra não perder o param antes de poder abrir o drawer.
  // Quando as permissões resolvem, o efeito re-roda (canAddEvent é dependência), abre o
  // drawer e só então limpa o search param.
  useEffect(() => {
    if (!autoOpenDrawer || !canAddEvent) {
      return
    }

    if (autoOpenDrawer === 'generate') {
      setIsGenerateDrawerOpen(true)
      navigate({ to: '/trips/$tripId/events', params: { tripId }, search: {}, replace: true })
    } else if (autoOpenDrawer === 'add') {
      navigate({ to: '/trips/$tripId/events/add', params: { tripId }, replace: true })
    }
  }, [autoOpenDrawer, canAddEvent, tripId, navigate])

  const eventsGroupedByDay = groupEventsByDay(enrichEventsWithStatus(events ?? []))

  return {
    tripSummary,
    isTripLoading,
    events: events ?? [],
    canAddEvent,
    canManageEvent,
    isEventsLoading,
    eventsGroupedByDay,
    generateEvents,
    isGenerating,
    isGenerateDrawerOpen,
    setIsGenerateDrawerOpen,
    deleteEvent,
    participants,
    currentUserId,
    joinEvent,
    leaveEvent,
    isJoiningEvent,
    isLeavingEvent,
  }
}

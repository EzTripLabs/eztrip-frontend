import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useParams } from '@tanstack/react-router'
import { addDays, format, parseISO } from 'date-fns'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { z } from 'zod'
import { useErrorHandler } from '@/hooks/helpers/use-error-handler'
import { usePermissions } from '@/hooks/helpers/use-permissions'
import type {
  AddEventParticipantsService,
  AddEventService,
  DeleteEventService,
  GenerateEventsService,
  GetEventsService,
  RemoveEventParticipantService,
  UpdateEventService,
} from '@/services/event'
import type { GetTripByIdService } from '@/services/trips'
import { useAuthStore } from '@/stores/auth-store'
import type {
  AvgCost,
  EventStatus,
  EventSummary,
  EventWithStatus,
  EventsGroupedByDate as EventsGroupedByDay,
} from '@/types/event-types'
import { QueryKeys } from '@/types/query-keys'
import { buildUTCDateFromSeparatedDateAndTime } from '@/utils/build-utc-date-from-separated-date-and-time'

type UseEventsPageModelProps = {
  getTripByIdService: GetTripByIdService
  getEventsService: GetEventsService
  generateEventsService: GenerateEventsService
  addEventService: AddEventService
  updateEventService: UpdateEventService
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

const eventFormSchema = z.object({
  name: z.string().min(2, { message: 'Name must be at least 2 characters' }).max(255),
  description: z.string().max(255).optional().or(z.literal('')),
  address: z.string().max(255).optional().or(z.literal('')),
  date: z.string().min(1, { message: 'Date is required' }),
  endTime: z.string().optional().or(z.literal('')),
  startTime: z.string().min(1, { message: 'Time is required' }),
  avgCost: z.enum(['', 'low', 'medium', 'high']).optional(),
  participantIds: z.array(z.string()).optional(),
})

export type EventFormValues = z.infer<typeof eventFormSchema>

export const useEventsPageModel = ({
  getTripByIdService,
  getEventsService,
  generateEventsService,
  addEventService,
  updateEventService,
  deleteEventService,
  addEventParticipantsService,
  removeEventParticipantService,
}: UseEventsPageModelProps) => {
  const { t } = useTranslation()
  const { tripId } = useParams({ from: '/private/trips/$tripId/events' })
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

  const [isEventDrawerOpen, setIsEventDrawerOpen] = useState(false)
  const [editingEvent, setEditingEvent] = useState<EventSummary | null>(null)
  const [managingParticipantsItemId, setManagingParticipantsItemId] = useState<string | null>(null)

  const { data: events, isLoading: isEventsLoading } = useQuery({
    queryKey: [QueryKeys.GetEvents, tripId],
    queryFn: ({ signal }) => getEventsService(tripId, signal),
    enabled: !!tripId,
  })

  const { mutate: generateEvents, isPending: isGenerating } = useMutation({
    mutationFn: () => generateEventsService(tripId),
    onSuccess() {
      queryClient.invalidateQueries({ queryKey: [QueryKeys.GetEvents, tripId] })

      toast.success(t('Event generated successfully'))
    },
    onError(error) {
      errorHandler(error)
    },
  })

  const form = useForm<EventFormValues>({
    resolver: zodResolver(eventFormSchema),
    mode: 'onTouched',
    defaultValues: {
      date: '',
      startTime: '',
      endTime: '',
      name: '',
      address: '',
      description: '',
      avgCost: undefined,
      participantIds: [],
    },
  })

  const isEndTimeNextDay = (start: string, end: string) => {
    return end < start
  }

  const buildRequestBody = (values: EventFormValues) => {
    let endDate = values.date

    if (values.endTime && isEndTimeNextDay(values.startTime, values.endTime)) {
      endDate = format(addDays(parseISO(values.date), 1), 'yyyy-MM-dd')
    }

    return {
      name: values.name,
      description: values.description ?? '',
      address: values.address ?? '',
      startAt: buildUTCDateFromSeparatedDateAndTime(values.date, values.startTime),
      endAt: values.endTime ? buildUTCDateFromSeparatedDateAndTime(endDate, values.endTime) : undefined,
      avgCost: values.avgCost || undefined,
      participantIds: values.participantIds ?? [],
    }
  }

  const { mutate: addEvent, isPending: isAddEventLoading } = useMutation({
    mutationFn: (values: EventFormValues) => addEventService(tripId, buildRequestBody(values)),
    onSuccess() {
      queryClient.invalidateQueries({ queryKey: [QueryKeys.GetEvents, tripId] })
      toast.success(t('Event added successfully'))
      form.reset()
      setIsEventDrawerOpen(false)
    },
    onError(error) {
      errorHandler(error)
    },
  })

  const { mutate: updateEvent, isPending: isUpdateEventLoading } = useMutation({
    mutationFn: (values: EventFormValues) => {
      if (!editingEvent) {
        throw new Error('No event selected for editing')
      }
      return updateEventService(tripId, editingEvent.id, buildRequestBody(values))
    },
    onSuccess() {
      queryClient.invalidateQueries({ queryKey: [QueryKeys.GetEvents, tripId] })
      toast.success(t('Event updated successfully'))
      form.reset()
      setEditingEvent(null)
      setIsEventDrawerOpen(false)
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

  const { mutate: addParticipants } = useMutation({
    mutationFn: ({ eventId, userIds }: { eventId: string; userIds: string[] }) =>
      addEventParticipantsService(tripId, eventId, { userIds }),
    onSuccess() {
      queryClient.invalidateQueries({ queryKey: [QueryKeys.GetEvents, tripId] })
      toast.success(t('Participants added to event'))
    },
    onError(error) {
      errorHandler(error)
    },
  })

  const { mutate: removeParticipant } = useMutation({
    mutationFn: ({ eventId, userId }: { eventId: string; userId: string }) =>
      removeEventParticipantService(tripId, eventId, userId),
    onSuccess() {
      queryClient.invalidateQueries({ queryKey: [QueryKeys.GetEvents, tripId] })
      toast.success(t('Participant removed from event'))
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

  const openAddDrawer = () => {
    if (!canAddEvent) {
      return
    }

    setEditingEvent(null)
    form.reset({
      date: '',
      startTime: '',
      endTime: '',
      name: '',
      address: '',
      description: '',
      avgCost: undefined,
      participantIds: [],
    })
    setIsEventDrawerOpen(true)
  }

  const openEditDrawer = (event: EventSummary) => {
    if (!canManageEvent(event.createdBy)) {
      return
    }

    setEditingEvent(event)

    // O backend armazena em UTC. O form opera com horário/data local, então
    // convertemos antes de preencher. Sem isso o usuário vê o horário em UTC
    // e ao salvar o `buildUTCDate...` aplica o offset uma segunda vez (bug
    // de double-offset que faz o horário "andar" a cada save).
    const startAtLocal = new Date(event.startAt)
    const endAtLocal = event.endAt ? new Date(event.endAt) : null

    form.reset({
      date: format(startAtLocal, 'yyyy-MM-dd'),
      startTime: format(startAtLocal, 'HH:mm'),
      endTime: endAtLocal ? format(endAtLocal, 'HH:mm') : undefined,
      name: event.name,
      address: event.address ?? '',
      description: event.description ?? '',
      avgCost: event.metadata?.avgCost as AvgCost,
    })

    setIsEventDrawerOpen(true)
  }

  const handleEventFormSubmit = form.handleSubmit(values => {
    if (editingEvent) {
      updateEvent(values)
    } else {
      addEvent(values)
    }
  })

  const isSubmittingForm = isAddEventLoading || isUpdateEventLoading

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
    isEventDrawerOpen,
    setIsEventDrawerOpen,
    editingEvent,
    openAddDrawer,
    openEditDrawer,
    deleteEvent,
    form,
    handleEventFormSubmit,
    isSubmittingForm,
    participants,
    managingParticipantsItem: events?.find(i => i.id === managingParticipantsItemId) ?? null,
    setManagingParticipantsItem: (item: EventSummary | null) => setManagingParticipantsItemId(item?.id ?? null),
    addParticipants,
    removeParticipant,
    currentUserId,
    joinEvent,
    leaveEvent,
    isJoiningEvent,
    isLeavingEvent,
  }
}

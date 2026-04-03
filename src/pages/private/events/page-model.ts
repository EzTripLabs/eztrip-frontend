import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useNavigate, useParams } from '@tanstack/react-router'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { z } from 'zod'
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
import type { AvgCost, EventSummary, EventsGroupedByDate as EventsGroupedByDay } from '@/types/event-types'
import { QueryKeys } from '@/types/query-keys'
import { useErrorHandler } from '@/utils/use-error-handler'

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

const groupEventsByDay = (events: EventSummary[]): EventsGroupedByDay[] => {
  const groups = new Map<string, EventsGroupedByDay>()

  for (const event of events) {
    const dateKey = event.startAt.split('T')[0]
    const existing = groups.get(dateKey)

    if (existing) {
      existing.events.push(event)
    } else {
      groups.set(dateKey, { date: dateKey, events: [event] })
    }
  }

  return [...groups.values()].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
}

const eventFormSchema = z.object({
  date: z.string().min(1, { message: 'Data é obrigatória' }),
  time: z.string().min(1, { message: 'Horário é obrigatório' }),
  endTime: z.string().optional().or(z.literal('')),
  name: z.string().min(2, { message: 'Nome deve ter pelo menos 2 caracteres' }).max(255),
  address: z.string().max(255).optional().or(z.literal('')),
  description: z.string().max(255).optional().or(z.literal('')),
  avgCost: z.enum(['low', 'medium', 'high']).optional(),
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
  const navigate = useNavigate()
  const { t } = useTranslation()
  const { tripId } = useParams({ from: '/private/trips/$tripId/events' })
  const { errorHandler } = useErrorHandler()
  const queryClient = useQueryClient()

  const { data: tripSummary } = useQuery({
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
      time: '',
      endTime: '',
      name: '',
      address: '',
      description: '',
      avgCost: undefined,
      participantIds: [],
    },
  })

  const buildRequestBody = (values: EventFormValues) => ({
    startAt: `${values.date}T${values.time}:00`,
    endAt: values.endTime ? `${values.date}T${values.endTime}:00` : undefined,
    name: values.name,
    address: values.address || undefined,
    description: values.description || undefined,
    avgCost: values.avgCost as AvgCost | undefined,
    participantIds: values.participantIds?.length ? values.participantIds : undefined,
  })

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

  const openAddDrawer = () => {
    setEditingEvent(null)
    form.reset({
      date: '',
      time: '',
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
    setEditingEvent(event)
    form.reset({
      date: event.startAt.split('T')[0],
      time: event.startAt.includes('T') ? event.startAt.split('T')[1].slice(0, 5) : '',
      endTime: event.endAt?.includes('T') ? event.endAt.split('T')[1].slice(0, 5) : '',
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

  const eventsGroupedByDay = groupEventsByDay(events ?? [])

  return {
    navigate,
    tripId,
    events: events ?? [],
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
  }
}

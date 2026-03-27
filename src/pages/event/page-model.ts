import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useNavigate, useParams } from '@tanstack/react-router'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { z } from 'zod'
import type {
  AddEventItemService,
  AddEventParticipantsService,
  DeleteEventItemService,
  GenerateEventService,
  GetEventService,
  RemoveEventParticipantService,
  UpdateEventItemService,
} from '@/services/event'
import type { GetTripByIdService } from '@/services/trips'
import type { AvgCost, EventDayGroup, EventItem } from '@/types/event-types'
import { QueryKeys } from '@/types/query-keys'
import { useErrorHandler } from '@/utils/use-error-handler'

type UseEventPageModelProps = {
  getTripByIdService: GetTripByIdService
  getEventService: GetEventService
  generateEventService: GenerateEventService
  addEventItemService: AddEventItemService
  updateEventItemService: UpdateEventItemService
  deleteEventItemService: DeleteEventItemService
  addEventParticipantsService: AddEventParticipantsService
  removeEventParticipantService: RemoveEventParticipantService
}

const groupItemsByDate = (items: { date: string }[]): EventDayGroup[] => {
  const groups = new Map<string, EventDayGroup>()

  for (const item of items) {
    const dateKey = item.date.split('T')[0]
    const existing = groups.get(dateKey)

    if (existing) {
      existing.items.push(item as EventDayGroup['items'][number])
    } else {
      groups.set(dateKey, { date: dateKey, items: [item as EventDayGroup['items'][number]] })
    }
  }

  return [...groups.values()].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
}

const eventItemFormSchema = z.object({
  date: z.string().min(1, { message: 'Data é obrigatória' }),
  time: z.string().min(1, { message: 'Horário é obrigatório' }),
  name: z.string().min(2, { message: 'Nome deve ter pelo menos 2 caracteres' }).max(255),
  address: z.string().max(255).optional().or(z.literal('')),
  description: z.string().max(255).optional().or(z.literal('')),
  avgCost: z.enum(['low', 'medium', 'high']).optional(),
  participantIds: z.array(z.string()).optional(),
})

export type EventItemFormValues = z.infer<typeof eventItemFormSchema>

export const useEventPageModel = ({
  getTripByIdService,
  getEventService,
  generateEventService,
  addEventItemService,
  updateEventItemService,
  deleteEventItemService,
  addEventParticipantsService,
  removeEventParticipantService,
}: UseEventPageModelProps) => {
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

  const [isItemDrawerOpen, setIsItemDrawerOpen] = useState(false)
  const [editingItem, setEditingItem] = useState<EventItem | null>(null)
  const [managingParticipantsItemId, setManagingParticipantsItemId] = useState<string | null>(null)

  const { data: event, isLoading } = useQuery({
    queryKey: [QueryKeys.GetEvents, tripId],
    queryFn: ({ signal }) => getEventService(tripId, signal),
  })

  const { mutate: generateEvent, isPending: isGenerating } = useMutation({
    mutationFn: () => generateEventService(tripId),
    onSuccess() {
      queryClient.invalidateQueries({ queryKey: [QueryKeys.GetEvents, tripId] })
      toast.success(t('Event generated successfully'))
    },
    onError(error) {
      errorHandler(error)
    },
  })

  const form = useForm<EventItemFormValues>({
    resolver: zodResolver(eventItemFormSchema),
    mode: 'onTouched',
    defaultValues: {
      date: '',
      time: '',
      name: '',
      address: '',
      description: '',
      avgCost: undefined,
      participantIds: [],
    },
  })

  const buildRequestBody = (values: EventItemFormValues) => ({
    date: `${values.date}T${values.time}:00`,
    name: values.name,
    address: values.address || undefined,
    description: values.description || undefined,
    avgCost: values.avgCost as AvgCost | undefined,
    participantIds: values.participantIds?.length ? values.participantIds : undefined,
  })

  const { mutate: addEventItem, isPending: isAddingItem } = useMutation({
    mutationFn: (values: EventItemFormValues) => addEventItemService(tripId, buildRequestBody(values)),
    onSuccess() {
      queryClient.invalidateQueries({ queryKey: [QueryKeys.GetEvents, tripId] })
      toast.success(t('Event item added successfully'))
      form.reset()
      setIsItemDrawerOpen(false)
    },
    onError(error) {
      errorHandler(error)
    },
  })

  const { mutate: updateEventItem, isPending: isUpdatingItem } = useMutation({
    mutationFn: (values: EventItemFormValues) => {
      if (!editingItem) {
        throw new Error('No item selected for editing')
      }
      return updateEventItemService(tripId, editingItem.id, buildRequestBody(values))
    },
    onSuccess() {
      queryClient.invalidateQueries({ queryKey: [QueryKeys.GetEvents, tripId] })
      toast.success(t('Event item updated successfully'))
      form.reset()
      setEditingItem(null)
      setIsItemDrawerOpen(false)
    },
    onError(error) {
      errorHandler(error)
    },
  })

  const { mutate: deleteEventItem } = useMutation({
    mutationFn: (itemId: string) => deleteEventItemService(tripId, itemId),
    onSuccess() {
      queryClient.invalidateQueries({ queryKey: [QueryKeys.GetEvents, tripId] })
      toast.success(t('Event item removed successfully'))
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
    setEditingItem(null)
    form.reset({ date: '', time: '', name: '', address: '', description: '', avgCost: undefined, participantIds: [] })
    setIsItemDrawerOpen(true)
  }

  const openEditDrawer = (item: EventItem) => {
    setEditingItem(item)
    form.reset({
      date: item.date.split('T')[0],
      time: item.date.includes('T') ? item.date.split('T')[1].slice(0, 5) : '',
      name: item.name,
      address: item.address ?? '',
      description: item.description ?? '',
      avgCost: item.avgCost ?? undefined,
    })
    setIsItemDrawerOpen(true)
  }

  const handleItemFormSubmit = form.handleSubmit(values => {
    if (editingItem) {
      updateEventItem(values)
    } else {
      addEventItem(values)
    }
  })

  const isSubmittingItem = isAddingItem || isUpdatingItem

  const groupedDays = event?.items ? groupItemsByDate(event.items) : []

  return {
    navigate,
    tripId,
    event,
    isLoading,
    groupedDays,
    generateEvent,
    isGenerating,
    isItemDrawerOpen,
    setIsItemDrawerOpen,
    editingItem,
    openAddDrawer,
    openEditDrawer,
    deleteEventItem,
    form,
    handleItemFormSubmit,
    isSubmittingItem,
    participants,
    managingParticipantsItem: event?.items.find(i => i.id === managingParticipantsItemId) ?? null,
    setManagingParticipantsItem: (item: EventItem | null) => setManagingParticipantsItemId(item?.id ?? null),
    addParticipants,
    removeParticipant,
  }
}

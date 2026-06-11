import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from '@tanstack/react-router'
import { addDays, format, parseISO } from 'date-fns'
import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { z } from 'zod'
import { useErrorHandler } from '@/hooks/helpers/use-error-handler'
import { usePermissions } from '@/hooks/helpers/use-permissions'
import type { AddEventService, GetEventsService, UpdateEventService } from '@/services/event'
import type { GetTripByIdService } from '@/services/trips'
import { type AvgCost, EVENT_TYPES } from '@/types/event-types'
import { QueryKeys } from '@/types/query-keys'
import { buildUTCDateFromSeparatedDateAndTime } from '@/utils/build-utc-date-from-separated-date-and-time'

type UseEventFormPageModelProps = {
  tripId: string
  eventId?: string
  getTripByIdService: GetTripByIdService
  getEventsService: GetEventsService
  addEventService: AddEventService
  updateEventService: UpdateEventService
}

const eventFormSchema = z.object({
  name: z.string().min(2, { message: 'Name must be at least 2 characters' }).max(255),
  description: z.string().max(255).optional().or(z.literal('')),
  address: z.string().max(255).optional().or(z.literal('')),
  date: z.string().min(1, { message: 'Date is required' }),
  endTime: z.string().optional().or(z.literal('')),
  startTime: z.string().min(1, { message: 'Time is required' }),
  avgCost: z.enum(['', 'low', 'medium', 'high']).optional(),
  eventType: z.string().optional().or(z.literal('')),
  customType: z.string().max(60).optional().or(z.literal('')),
  participantIds: z.array(z.string()).optional(),
})

export type EventFormValues = z.infer<typeof eventFormSchema>

const EMPTY_EVENT_FORM: EventFormValues = {
  date: '',
  startTime: '',
  endTime: '',
  name: '',
  address: '',
  description: '',
  avgCost: undefined,
  eventType: '',
  customType: '',
  participantIds: [],
}

const isEventTypeSlug = (value: string): boolean => (EVENT_TYPES as readonly string[]).includes(value)

export const useEventFormPageModel = ({
  tripId,
  eventId,
  getTripByIdService,
  getEventsService,
  addEventService,
  updateEventService,
}: UseEventFormPageModelProps) => {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { errorHandler } = useErrorHandler()
  const queryClient = useQueryClient()
  const { hasPermission, canManageEvent } = usePermissions({ tripId })

  const isEditMode = !!eventId
  const canAddEvent = hasPermission('Events.Add')

  const { data: tripSummary, isLoading: isTripLoading } = useQuery({
    queryKey: [QueryKeys.GetTripById, tripId],
    queryFn: ({ signal }) => getTripByIdService(tripId, signal),
    enabled: !!tripId,
  })

  const { data: events, isLoading: isEventLoading } = useQuery({
    queryKey: [QueryKeys.GetEvents, tripId],
    queryFn: ({ signal }) => getEventsService(tripId, signal),
    enabled: !!tripId && isEditMode,
  })

  const editingEvent = isEditMode ? (events?.find(e => e.id === eventId) ?? null) : null
  const participants = tripSummary?.participants ?? []

  const form = useForm<EventFormValues>({
    resolver: zodResolver(eventFormSchema),
    mode: 'onTouched',
    defaultValues: EMPTY_EVENT_FORM,
  })

  useEffect(() => {
    if (!editingEvent) {
      return
    }

    const startAtLocal = new Date(editingEvent.startAt)
    const endAtLocal = editingEvent.endAt ? new Date(editingEvent.endAt) : null

    const storedType = editingEvent.metadata?.activityType ?? ''
    const knownSlug = isEventTypeSlug(storedType)
    const eventTypeValue = !storedType ? '' : knownSlug ? storedType : 'other'
    const customTypeValue = !storedType || knownSlug ? '' : storedType

    form.reset({
      date: format(startAtLocal, 'yyyy-MM-dd'),
      startTime: format(startAtLocal, 'HH:mm'),
      endTime: endAtLocal ? format(endAtLocal, 'HH:mm') : undefined,
      name: editingEvent.name,
      address: editingEvent.address ?? '',
      description: editingEvent.description ?? '',
      avgCost: editingEvent.metadata?.avgCost as AvgCost,
      eventType: eventTypeValue,
      customType: customTypeValue,
    })
  }, [editingEvent, form])

  const isEndTimeNextDay = (start: string, end: string) => end < start

  const resolveTypeForRequest = (eventType: string | undefined, customType: string | undefined): string | undefined => {
    if (!eventType) {
      return undefined
    }
    if (eventType === 'other') {
      const trimmed = customType?.trim()
      return trimmed || 'other'
    }
    return eventType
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
      activityType: resolveTypeForRequest(values.eventType, values.customType),
      participantIds: values.participantIds ?? [],
    }
  }

  const { mutate: addEvent, isPending: isAddEventLoading } = useMutation({
    mutationFn: (values: EventFormValues) => addEventService(tripId, buildRequestBody(values)),
    onSuccess(data) {
      queryClient.invalidateQueries({ queryKey: [QueryKeys.GetEvents, tripId] })
      toast.success(t('Event added successfully'))
      navigate({ to: '/trips/$tripId/events/$eventId', params: { tripId, eventId: data.itemId } })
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
      navigate({ to: '/trips/$tripId/events/$eventId', params: { tripId, eventId: editingEvent?.id ?? '' } })
    },
    onError(error) {
      errorHandler(error)
    },
  })

  const isSubmittingForm = isAddEventLoading || isUpdateEventLoading

  const handleEventFormSubmit = form.handleSubmit(values => {
    if (isEditMode) {
      updateEvent(values)
    } else {
      addEvent(values)
    }
  })

  const canEdit = isEditMode ? canManageEvent(editingEvent?.createdBy ?? '') : canAddEvent

  return {
    tripSummary,
    isTripLoading,
    isEventLoading,
    isEditMode,
    form,
    handleSubmit: handleEventFormSubmit,
    isSubmittingForm,
    participants,
    canAddEvent,
    canEdit,
  }
}

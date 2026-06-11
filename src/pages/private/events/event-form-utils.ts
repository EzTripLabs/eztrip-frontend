import { addDays, format, parseISO } from 'date-fns'
import { z } from 'zod'
import { type AvgCost, EVENT_TYPES, type EventStatus, type EventSummary } from '@/types/event-types'
import { buildUTCDateFromSeparatedDateAndTime } from '@/utils/build-utc-date-from-separated-date-and-time'

export const eventFormSchema = z.object({
  name: z.string().min(2, { message: 'Name must be at least 2 characters' }).max(255),
  description: z.string().max(255).optional().or(z.literal('')),
  address: z.string().max(255).optional().or(z.literal('')),
  date: z.string().min(1, { message: 'Date is required' }),
  endTime: z.string().optional().or(z.literal('')),
  startTime: z.string().min(1, { message: 'Time is required' }),
  avgCost: z.enum(['', 'low', 'medium', 'high']).optional(),
  // 'eventType' guarda o slug (do catálogo EVENT_TYPES) OU '' quando não foi definido.
  // 'customType' guarda o texto livre quando eventType === 'other'.
  eventType: z.string().optional().or(z.literal('')),
  customType: z.string().max(60).optional().or(z.literal('')),
  participantIds: z.array(z.string()).optional(),
})

export type EventFormValues = z.infer<typeof eventFormSchema>

export const EMPTY_EVENT_FORM: EventFormValues = {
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

const isEndTimeNextDay = (start: string, end: string) => end < start

const isEventTypeSlug = (value: string): boolean => (EVENT_TYPES as readonly string[]).includes(value)

// Converte a dupla (eventType, customType) do form pra string única `activityType` enviada ao backend.
// - eventType vazio → undefined (omite)
// - eventType === 'other' + customType com texto → usa customType
// - eventType === 'other' + customType vazio → 'other'
// - eventType ∈ EVENT_TYPES (não-other) → eventType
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

export const buildRequestBody = (values: EventFormValues) => {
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

// Mapeia um EventSummary para os valores do formulário de edição.
// O backend armazena em UTC; o form opera com data/horário local, então convertemos antes de
// preencher. Sem isso o usuário veria o horário em UTC e ao salvar o `buildUTCDate...` aplicaria
// o offset uma segunda vez (bug de double-offset que faz o horário "andar" a cada save).
// O `metadata.activityType` (string) é desmembrado na dupla (eventType, customType):
// - slug conhecido → eventType = slug, customType = ''
// - string custom → eventType = 'other', customType = string
// - ausente → ambos vazios
export const mapEventToFormValues = (event: EventSummary): EventFormValues => {
  const startAtLocal = new Date(event.startAt)
  const endAtLocal = event.endAt ? new Date(event.endAt) : null

  const storedType = event.metadata?.activityType ?? ''
  const isKnownSlug = isEventTypeSlug(storedType)
  const eventTypeValue = !storedType ? '' : isKnownSlug ? storedType : 'other'
  const customTypeValue = !storedType || isKnownSlug ? '' : storedType

  return {
    date: format(startAtLocal, 'yyyy-MM-dd'),
    startTime: format(startAtLocal, 'HH:mm'),
    endTime: endAtLocal ? format(endAtLocal, 'HH:mm') : '',
    name: event.name,
    address: event.address ?? '',
    description: event.description ?? '',
    avgCost: (event.metadata?.avgCost as AvgCost) || undefined,
    eventType: eventTypeValue,
    customType: customTypeValue,
    participantIds: [],
  }
}

export const getEventStatus = (event: EventSummary, now: number = Date.now()): EventStatus => {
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

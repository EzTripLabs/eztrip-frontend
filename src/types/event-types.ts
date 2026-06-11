export type AvgCost = 'low' | 'medium' | 'high'

export type EventStatus = 'past' | 'ongoing' | 'upcoming'

export const EVENT_TYPES = [
  'underground',
  'gastronomic',
  'adventure',
  'museum',
  'nature',
  'nightlife',
  'cultural',
  'other',
] as const

export type EventType = (typeof EVENT_TYPES)[number]

// Tipos oferecidos na geração por IA. Exclui 'other' de propósito: tipo livre no prompt
// abre margem pra alucinação da IA, então só permitimos slugs conhecidos do catálogo.
export const AI_EVENT_TYPES = EVENT_TYPES.filter((type): type is EventType => type !== 'other')

const EVENT_TYPE_LABELS: Record<EventType, string> = {
  underground: 'Underground',
  gastronomic: 'Gastronomic',
  adventure: 'Adventure',
  museum: 'Museum',
  nature: 'Nature',
  nightlife: 'Nightlife',
  cultural: 'Cultural',
  other: 'Other',
}

// Devolve a chave de i18n do label do tipo conhecido.
// Para tipos customizados (string fora do catálogo) o caller deve usar o valor literal.
export const getEventTypeLabel = (type: EventType): string => EVENT_TYPE_LABELS[type]

export const isKnownEventType = (value: string): value is EventType =>
  (EVENT_TYPES as readonly string[]).includes(value)

export type EventSummary = {
  id: string
  name: string
  description: string
  address: string
  startAt: string
  endAt?: string | null
  metadata: Record<string, string>
  createdBy?: string | null
  participantsIds: string[]
}

export type EventWithStatus = EventSummary & {
  status: EventStatus
}

// Despesa vinculada a um evento, no formato retornado por GET /events/{eventId}.
export type EventExpense = {
  id: string
  title: string
  category: string
  totalAmount: number
  currency: string
  paidByUserId: string
}

// Resposta de GET /events/{eventId}: o evento + as despesas vinculadas a ele.
export type EventDetail = {
  event: EventSummary
  expenses: EventExpense[]
}

export type EventsGroupedByDate = {
  date: string
  events: EventWithStatus[]
}

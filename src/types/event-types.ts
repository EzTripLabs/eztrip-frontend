export type AvgCost = 'low' | 'medium' | 'high'

export type EventStatus = 'past' | 'ongoing' | 'upcoming'

export type EventSummary = {
  id: string
  name: string
  description: string
  address: string
  startAt: string
  endAt?: string
  metadata: Record<string, string>
  createdBy?: string
  participantsIds: string[]
}

export type EventWithStatus = EventSummary & {
  status: EventStatus
}

export type EventsGroupedByDate = {
  date: string
  events: EventWithStatus[]
}

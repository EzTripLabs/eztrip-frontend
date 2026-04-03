export type AvgCost = 'low' | 'medium' | 'high'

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

export type EventsGroupedByDate = {
  date: string
  events: EventSummary[]
}

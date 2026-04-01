export type AvgCost = 'low' | 'medium' | 'high'

export type Event = {
  id: string
  startAt: string
  endAt?: string
  name: string
  address?: string
  description?: string
  createdBy?: string
  locationDetails?: string
  participantIds: string[]
}

export type EventsGroupedByDate = {
  date: string
  events: Event[]
}

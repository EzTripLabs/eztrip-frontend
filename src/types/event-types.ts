export type AvgCost = 'low' | 'medium' | 'high'

export type Event = {
  id: string
  date: string
  name: string
  address?: string
  description?: string
  avgCost?: AvgCost
  participantIds: string[]
}

export type EventsGroupedByDate = {
  date: string
  events: Event[]
}

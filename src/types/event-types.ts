export type AvgCost = 'low' | 'medium' | 'high'

export type EventItem = {
  id: string
  date: string
  name: string
  address?: string
  description?: string
  avgCost?: AvgCost
  participantIds: string[]
}

export type EventResponse = {
  items: EventItem[]
}

export type EventDayGroup = {
  date: string
  items: EventItem[]
}

export type AddEventItemRequest = {
  date: string
  name: string
  address?: string
  description?: string
  avgCost?: AvgCost
  participantIds?: string[]
}

export type AddEventParticipantsRequest = {
  userIds: string[]
}

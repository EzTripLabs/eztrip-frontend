export type AvgCost = 'low' | 'medium' | 'high'

export type RoadmapItem = {
  id: string
  date: string
  name: string
  expectedTime: string
  address?: string
  description?: string
  avgCost?: AvgCost
}

export type Roadmap = {
  id: string
  tripId: string
  createdAt: string
  updatedAt: string
  items: RoadmapItem[]
}

export type RoadmapDayGroup = {
  date: string
  items: RoadmapItem[]
}

export type AddRoadmapItemRequest = {
  date: string
  name: string
  expectedTime: string
  address?: string
  description?: string
  avgCost?: AvgCost
}

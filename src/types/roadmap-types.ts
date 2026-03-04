export type RoadmapPlace = {
  title: string
  description: string
  avg_cost: 'low' | 'medium' | 'high'
}

export type RoadmapDay = {
  date: string
  places: RoadmapPlace[]
}

export type Roadmap = {
  id: string
  tripId: string
  content: {
    data: RoadmapDay[]
  }
  generatedAt: string
}

export type PackingItem = {
  id: string
  title: string
  checked: boolean
  sortOrder?: number
}

export type PackingCategory = {
  id: string
  name: string
  iconKey?: string
  isCustom?: boolean
  sortOrder?: number
  items: PackingItem[]
}

export type PackingList = {
  id: string
  tripId?: string
  version: number
  tripName: string
  daysLeft?: number
  metadataJson?: Record<string, unknown> | null
  categories: PackingCategory[]
}

export type PackingItem = {
  id: string
  title: string
  checked: boolean
  sortOrder?: number
}

export type PackingCategory = {
  id: string
  name: string
  templateKey?: string | null
  sortOrder?: number
  items: PackingItem[]
}

export type PackingList = {
  id: string
  version: number
  categories: PackingCategory[]
}

export type User = {
  id: string
  name: string
  avatarPath: string
  avatarColor: string
  active: boolean
  createdAt: Date
  updatedAt: Date
}

export type UserSummary = {
  id: string
  name: string
  avatar: Avatar
}

export type Avatar = {
  url: string
  initials: string
  color: string
}

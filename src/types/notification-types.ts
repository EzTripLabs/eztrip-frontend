export type Notification = {
  id: string
  referenceId: string
  type: NotificationType
  status: NotificationStatus
  title: string
  description: string
  parameters?: Record<string, string>
  visual?: NotificationVisual
  createdAt: Date
}

export enum NotificationType {
  TripAccessRequest = 1,
}

export enum NotificationStatus {
  Unread = 1,
  Read = 2,
  Resolved = 3,
}

export type NotificationVisual = {
  actors: NotificationActor[]
}

export type NotificationActor = {
  type: NotificationActorType
  visual: NotificationActorVisual
  id?: string
  displayName?: string
}

export enum NotificationActorType {
  User = 1,
}

export type NotificationActorVisual = {
  visualType: NotificationVisualType
  value?: string // url, icon name, emoji, etc
}

export enum NotificationVisualType {
  AvatarUrl = 1,
}

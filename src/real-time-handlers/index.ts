import { HubConnection } from '@microsoft/signalr'
import type { QueryClient } from '@tanstack/react-query'
import type { UseNavigateResult } from '@tanstack/react-router'
import type { TFunction } from 'i18next'
import type { toast } from 'sonner'
import type { UserSummary } from '@/types/user-types'
import {
  type AccessRequestAcceptedMessage,
  accessRequestAcceptedHandler,
} from './access-requests/access-request-accepted-handler'
import {
  type NotificationCreatedMessage,
  notificationCreatedHandler,
} from './notifications/notification-created-handler'
import { type ParticipantJoinedMessage, participantJoinedHandler } from './participants/participant-joined-handler'
import { type ParticipantRemovedMessage, participantRemovedHandler } from './participants/participant-removed-handler'

enum RealTimeMessageType {
  NotificationCreated = 'NotificationCreated',
  ParticipantJoined = 'ParticipantJoined',
  ParticipantRemoved = 'ParticipantRemoved',
  AccessRequestAccepted = 'AccessRequestAccepted',
}

export type RealTimeHandlerResources = {
  currentUser: UserSummary
  queryClient: QueryClient
  t: TFunction
  toast: typeof toast
  navigate: UseNavigateResult<string>
}

export type IRealTimeHandler<TPayload> = (payload: TPayload, resources: RealTimeHandlerResources) => void

type RealTimeMessagePayloadMap = {
  [RealTimeMessageType.NotificationCreated]: NotificationCreatedMessage
  [RealTimeMessageType.ParticipantJoined]: ParticipantJoinedMessage
  [RealTimeMessageType.ParticipantRemoved]: ParticipantRemovedMessage
  [RealTimeMessageType.AccessRequestAccepted]: AccessRequestAcceptedMessage
}

type RealTimeHandlers = {
  [Key in RealTimeMessageType]: IRealTimeHandler<RealTimeMessagePayloadMap[Key]>
}

const registeredHandlers = new Set<string>()

const handlers: RealTimeHandlers = {
  [RealTimeMessageType.NotificationCreated]: notificationCreatedHandler,
  [RealTimeMessageType.ParticipantJoined]: participantJoinedHandler,
  [RealTimeMessageType.ParticipantRemoved]: participantRemovedHandler,
  [RealTimeMessageType.AccessRequestAccepted]: accessRequestAcceptedHandler,
}

export const registerRealTimeHandlers = (connection: HubConnection, resources: RealTimeHandlerResources) => {
  for (const [messageType, messageHandler] of Object.entries(handlers)) {
    if (registeredHandlers.has(messageType)) {
      return
    }

    connection.on(messageType, payload => messageHandler(payload, resources))

    connection.off(messageType, payload => messageHandler(payload, resources))

    registeredHandlers.add(messageType)
  }
}

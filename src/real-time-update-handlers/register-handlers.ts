import { HubConnection } from '@microsoft/signalr'
import type { QueryClient } from '@tanstack/react-query'
import { type NotificationCreatedMessage, notificationCreatedHandler } from './notifications/notification-created'
import { type ParticipantJoinedMessage, participantJoinedHandler } from './participants/participant-joined'
import { type ParticipantRemovedMessage, participantRemovedHandler } from './participants/participant-removed'

enum RealTimeMessageType {
  NotificationCreated = 'NotificationCreated',
  ParticipantJoined = 'ParticipantJoined',
  ParticipantRemoved = 'ParticipantRemoved',
}

export type RealTimeUpdateHandlers = {
  [RealTimeMessageType.NotificationCreated]: (payload: NotificationCreatedMessage, queryClient: QueryClient) => void
  [RealTimeMessageType.ParticipantJoined]: (payload: ParticipantJoinedMessage, queryClient: QueryClient) => void
  [RealTimeMessageType.ParticipantRemoved]: (payload: ParticipantRemovedMessage, queryClient: QueryClient) => void
}

export const registerRealTimeUpdateHandlers = (connection: HubConnection, queryClient: QueryClient) => {
  const handlers: RealTimeUpdateHandlers = {
    [RealTimeMessageType.NotificationCreated]: notificationCreatedHandler,
    [RealTimeMessageType.ParticipantJoined]: participantJoinedHandler,
    [RealTimeMessageType.ParticipantRemoved]: participantRemovedHandler,
  } as const

  for (const [messageType, messageHandler] of Object.entries(handlers)) {
    connection.on(messageType, payload => messageHandler(payload, queryClient))

    connection.off(messageType, payload => messageHandler(payload, queryClient))
  }
}

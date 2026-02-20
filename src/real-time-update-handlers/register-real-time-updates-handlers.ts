import { HubConnection } from '@microsoft/signalr'
import type { QueryClient } from '@tanstack/react-query'
import { notificationCreatedHandler } from './notifications/notification-created-handler'
import { participantJoinedHandler } from './participants/participant-joined'
import { participantRemovedHandler } from './participants/participant-removed'

enum RealTimeMessageType {
  NotificationCreated = 'NotificationCreated',
  ParticipantJoined = 'ParticipantJoined',
  ParticipantRemoved = 'ParticipantRemoved',
}

export const registerRealTimeUpdateHandlers = (connection: HubConnection, queryClient: QueryClient) => {
  const handlers = {
    [RealTimeMessageType.NotificationCreated]: notificationCreatedHandler,
    [RealTimeMessageType.ParticipantJoined]: participantJoinedHandler,
    [RealTimeMessageType.ParticipantRemoved]: participantRemovedHandler,
  } as const

  for (const [messageType, messageHandler] of Object.entries(handlers)) {
    connection.on(messageType, payload => messageHandler(payload, queryClient))

    connection.off(messageType, payload => messageHandler(payload, queryClient))
  }
}

import { HubConnection } from '@microsoft/signalr'
import type { QueryClient } from '@tanstack/react-query'
import type { ParsedLocation, UseNavigateResult } from '@tanstack/react-router'
import type { TFunction } from 'i18next'
import type { toast } from 'sonner'
import type { UserSummary } from '@/types/user-types'
import {
  type AccessRequestAcceptedMessage,
  accessRequestAcceptedHandler,
} from './access-requests/access-request-accepted-handler'
import {
  type AccessRequestRejectedMessage,
  accessRequestRejectedHandler,
} from './access-requests/access-request-rejected-handler'
import { type AccessRequestedMessage, accessRequestedHandler } from './access-requests/access-requested-handler'
import { type BudgetUpdatedMessage, budgetUpdatedHandler } from './budget/budget-updated-handler'
import {
  type EmailInvitationAcceptedMessage,
  emailInvitationAcceptedHandler,
} from './email-invitations/email-invitation-accepted-handler'
import {
  type EmailInvitationCreatedMessage,
  emailInvitationCreatedHandler,
} from './email-invitations/email-invitation-created-handler'
import {
  type EmailInvitationRevokedMessage,
  emailInvitationRevokedHandler,
} from './email-invitations/email-invitation-revoked-handler'
import { type EventCreatedMessage, eventCreatedHandler } from './events/event-created-handler'
import { type EventDeletedMessage, eventDeletedHandler } from './events/event-deleted-handler'
import { type EventUpdatedMessage, eventUpdatedHandler } from './events/event-updated-handler'
import { type ExpenseCreatedMessage, expenseCreatedHandler } from './expenses/expense-created-handler'
import { type ExpenseDeletedMessage, expenseDeletedHandler } from './expenses/expense-deleted-handler'
import { type ExpenseUpdatedMessage, expenseUpdatedHandler } from './expenses/expense-updated-handler'
import {
  type NotificationCreatedMessage,
  notificationCreatedHandler,
} from './notifications/notification-created-handler'
import { type PackingListUpdatedMessage, packingListUpdatedHandler } from './packing-lists/packing-list-updated-handler'
import { type AdminTransferredMessage, adminTransferredHandler } from './participants/admin-transferred-handler'
import { type ParticipantJoinedMessage, participantJoinedHandler } from './participants/participant-joined-handler'
import { type ParticipantRemovedMessage, participantRemovedHandler } from './participants/participant-removed-handler'
import { type PermissionsUpdatedMessage, permissionsUpdatedHandler } from './permissions/permissions-updated-handler'
import { type TripDeletedMessage, tripDeletedHandler } from './trips/trip-deleted-handler'
import { type TripUpdatedMessage, tripUpdatedHandler } from './trips/trip-updated-handler'
import { type ForceLogoutMessage, forceLogoutHandler } from './user/force-logout-handler'

enum RealTimeMessageType {
  TripDeleted = 'TripDeleted',
  TripUpdated = 'TripUpdated',
  NotificationCreated = 'NotificationCreated',
  ParticipantJoined = 'ParticipantJoined',
  ParticipantRemoved = 'ParticipantRemoved',
  PermissionsUpdated = 'PermissionsUpdated',
  AccessRequested = 'AccessRequested',
  AccessRequestAccepted = 'AccessRequestAccepted',
  AccessRequestRejected = 'AccessRequestRejected',
  ExpenseCreated = 'ExpenseCreated',
  ExpenseUpdated = 'ExpenseUpdated',
  ExpenseDeleted = 'ExpenseDeleted',
  EmailInvitationCreated = 'EmailInvitationCreated',
  EmailInvitationRevoked = 'EmailInvitationRevoked',
  EmailInvitationAccepted = 'EmailInvitationAccepted',
  AdminTransferred = 'AdminTransferred',
  ForceLogout = 'ForceLogout',
  BudgetUpdated = 'BudgetUpdated',
  EventCreated = 'EventCreated',
  EventUpdated = 'EventUpdated',
  EventDeleted = 'EventDeleted',
  PackingListUpdated = 'PackingListUpdated',
}

export type RealTimeHandlerResources = {
  currentUser: UserSummary
  queryClient: QueryClient
  t: TFunction
  toast: typeof toast
  navigate: UseNavigateResult<string>
  location: ParsedLocation
  sendToServer: (methodName: string, ...args: unknown[]) => Promise<unknown>
}

export type IRealTimeHandler<TPayload> = (payload: TPayload, resources: RealTimeHandlerResources) => void

type RealTimeMessagePayloadMap = {
  [RealTimeMessageType.TripDeleted]: TripDeletedMessage
  [RealTimeMessageType.TripUpdated]: TripUpdatedMessage
  [RealTimeMessageType.NotificationCreated]: NotificationCreatedMessage
  [RealTimeMessageType.ParticipantJoined]: ParticipantJoinedMessage
  [RealTimeMessageType.ParticipantRemoved]: ParticipantRemovedMessage
  [RealTimeMessageType.PermissionsUpdated]: PermissionsUpdatedMessage
  [RealTimeMessageType.AccessRequested]: AccessRequestedMessage
  [RealTimeMessageType.AccessRequestAccepted]: AccessRequestAcceptedMessage
  [RealTimeMessageType.AccessRequestRejected]: AccessRequestRejectedMessage
  [RealTimeMessageType.ExpenseCreated]: ExpenseCreatedMessage
  [RealTimeMessageType.ExpenseUpdated]: ExpenseUpdatedMessage
  [RealTimeMessageType.ExpenseDeleted]: ExpenseDeletedMessage
  [RealTimeMessageType.EmailInvitationCreated]: EmailInvitationCreatedMessage
  [RealTimeMessageType.EmailInvitationRevoked]: EmailInvitationRevokedMessage
  [RealTimeMessageType.EmailInvitationAccepted]: EmailInvitationAcceptedMessage
  [RealTimeMessageType.AdminTransferred]: AdminTransferredMessage
  [RealTimeMessageType.ForceLogout]: ForceLogoutMessage
  [RealTimeMessageType.BudgetUpdated]: BudgetUpdatedMessage
  [RealTimeMessageType.EventCreated]: EventCreatedMessage
  [RealTimeMessageType.EventUpdated]: EventUpdatedMessage
  [RealTimeMessageType.EventDeleted]: EventDeletedMessage
  [RealTimeMessageType.PackingListUpdated]: PackingListUpdatedMessage
}

type RealTimeHandlers = {
  [Key in RealTimeMessageType]: IRealTimeHandler<RealTimeMessagePayloadMap[Key]>
}

const registeredHandlers = new WeakMap<HubConnection, Set<string>>()

const handlers: RealTimeHandlers = {
  [RealTimeMessageType.TripDeleted]: tripDeletedHandler,
  [RealTimeMessageType.TripUpdated]: tripUpdatedHandler,
  [RealTimeMessageType.NotificationCreated]: notificationCreatedHandler,
  [RealTimeMessageType.ParticipantJoined]: participantJoinedHandler,
  [RealTimeMessageType.ParticipantRemoved]: participantRemovedHandler,
  [RealTimeMessageType.PermissionsUpdated]: permissionsUpdatedHandler,
  [RealTimeMessageType.AccessRequested]: accessRequestedHandler,
  [RealTimeMessageType.AccessRequestAccepted]: accessRequestAcceptedHandler,
  [RealTimeMessageType.AccessRequestRejected]: accessRequestRejectedHandler,
  [RealTimeMessageType.ExpenseCreated]: expenseCreatedHandler,
  [RealTimeMessageType.ExpenseUpdated]: expenseUpdatedHandler,
  [RealTimeMessageType.ExpenseDeleted]: expenseDeletedHandler,
  [RealTimeMessageType.EmailInvitationCreated]: emailInvitationCreatedHandler,
  [RealTimeMessageType.EmailInvitationRevoked]: emailInvitationRevokedHandler,
  [RealTimeMessageType.EmailInvitationAccepted]: emailInvitationAcceptedHandler,
  [RealTimeMessageType.AdminTransferred]: adminTransferredHandler,
  [RealTimeMessageType.ForceLogout]: forceLogoutHandler,
  [RealTimeMessageType.BudgetUpdated]: budgetUpdatedHandler,
  [RealTimeMessageType.EventCreated]: eventCreatedHandler,
  [RealTimeMessageType.EventUpdated]: eventUpdatedHandler,
  [RealTimeMessageType.EventDeleted]: eventDeletedHandler,
  [RealTimeMessageType.PackingListUpdated]: packingListUpdatedHandler,
}

const resourcesRef = {
  current: {} as RealTimeHandlerResources,
}

export const registerRealTimeHandlers = (connection: HubConnection, resources: RealTimeHandlerResources) => {
  resourcesRef.current = resources
  const connectionRegisteredHandlers = registeredHandlers.get(connection) ?? new Set<string>()

  for (const [messageType, messageHandler] of Object.entries(handlers)) {
    if (connectionRegisteredHandlers.has(messageType)) {
      continue
    }

    const stableHandler = (payload: unknown) => {
      messageHandler(payload as never, resourcesRef.current)
    }

    connection.on(messageType, stableHandler)

    connectionRegisteredHandlers.add(messageType)
  }

  registeredHandlers.set(connection, connectionRegisteredHandlers)
}

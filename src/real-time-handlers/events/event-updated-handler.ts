import type { IRealTimeHandler } from '..'
import type { EventCreatedMessage } from './event-created-handler'
import { upsertEvent, upsertEventList } from './event-created-handler'

export type EventUpdatedMessage = EventCreatedMessage

export const eventUpdatedHandler: IRealTimeHandler<EventUpdatedMessage> = (payload, { queryClient }) => {
  upsertEventList(payload, queryClient)
  upsertEvent(payload, queryClient)
}

import type { QueryClient } from '@tanstack/react-query'
import type { EventSummary } from '@/types/event-types'
import { QueryKeys } from '@/types/query-keys'
import type { IRealTimeHandler } from '..'

export type EventDeletedMessage = {
  tripId: string
  eventId: string
}

export const eventDeletedHandler: IRealTimeHandler<EventDeletedMessage> = (payload, { queryClient }) => {
  removeEvent(payload, queryClient)
}

const removeEvent = (payload: EventDeletedMessage, queryClient: QueryClient) => {
  const queryKey = [QueryKeys.GetEvents, payload.tripId]

  try {
    queryClient.setQueryData<EventSummary[] | undefined>(queryKey, oldData => {
      if (!oldData) {
        return undefined
      }

      return oldData.filter(event => event.id !== payload.eventId)
    })
  } catch {
    queryClient.invalidateQueries({ queryKey })
  }
}

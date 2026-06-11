import type { QueryClient } from '@tanstack/react-query'
import type { EventDetail, EventSummary } from '@/types/event-types'
import { QueryKeys } from '@/types/query-keys'
import type { IRealTimeHandler } from '..'

export type EventCreatedMessage = {
  tripId: string
  event: EventSummary
}

export const eventCreatedHandler: IRealTimeHandler<EventCreatedMessage> = (payload, { queryClient }) => {
  upsertEventList(payload, queryClient)
  upsertEvent(payload, queryClient)
}

export const upsertEventList = (payload: EventCreatedMessage, queryClient: QueryClient) => {
  const queryKey = [QueryKeys.GetEvents, payload.tripId]

  try {
    queryClient.setQueryData<EventSummary[] | undefined>(queryKey, oldData => {
      if (!oldData) {
        return undefined
      }

      const eventExists = oldData.some(event => event.id === payload.event.id)

      if (eventExists) {
        return oldData.map(event => (event.id === payload.event.id ? payload.event : event))
      }

      return [...oldData, payload.event]
    })
  } catch {
    queryClient.invalidateQueries({ queryKey })
  }
}

export const upsertEvent = (payload: EventCreatedMessage, queryClient: QueryClient) => {
  const queryKey = [QueryKeys.GetEventById, payload.event.id]

  try {
    queryClient.setQueryData<EventDetail | undefined>(queryKey, oldData => {
      if (oldData) {
        return { ...oldData, event: payload.event }
      }

      return { event: payload.event, expenses: [] }
    })
  } catch {
    queryClient.invalidateQueries({ queryKey })
  }
}

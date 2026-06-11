import type { QueryClient } from '@tanstack/react-query'
import type { EventSummary } from '@/types/event-types'
import { QueryKeys } from '@/types/query-keys'
import type { IRealTimeHandler } from '..'

export type EventDeletedMessage = {
  tripId: string
  eventId: string
}

const pendingLocalDeletions = new Set<string>()

export const markPendingLocalDeletion = (eventId: string) => {
  pendingLocalDeletions.add(eventId)
}

export const eventDeletedHandler: IRealTimeHandler<EventDeletedMessage> = (
  payload,
  { queryClient, location, navigate, toast, t },
) => {
  const isLocalDeletion = pendingLocalDeletions.has(payload.eventId)
  pendingLocalDeletions.delete(payload.eventId)

  removeEventFromList(payload, queryClient)
  queryClient.removeQueries({ queryKey: [QueryKeys.GetEventById, payload.eventId] })

  if (isLocalDeletion) {
    return
  }

  const isOnDeletedEventPage = location.pathname === `/trips/${payload.tripId}/events/${payload.eventId}`

  if (isOnDeletedEventPage) {
    toast.info(t('This event has just been deleted'))
    navigate({ to: `/trips/${payload.tripId}/events`, replace: true })
  }
}

const removeEventFromList = (payload: EventDeletedMessage, queryClient: QueryClient) => {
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

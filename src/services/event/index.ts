import axios from 'axios'
import type { AddEventItemRequest, AddEventParticipantsRequest, EventResponse } from '@/types/event-types'
import { eztripApi } from '../eztrip-api'

export type GetEventService = (tripId: string, signal: AbortSignal) => Promise<EventResponse | null>

export const getEventService: GetEventService = async (tripId, signal) => {
  try {
    const { data } = await eztripApi.get(`/trips/${tripId}/events`, { signal })

    return data
  } catch (error) {
    if (axios.isAxiosError(error) && error.response?.status === 404) {
      return null
    }

    throw error
  }
}

export type GenerateEventService = (tripId: string) => Promise<{ tripId: string }>

export const generateEventService: GenerateEventService = async tripId => {
  const { data } = await eztripApi.post(`/trips/${tripId}/events/generate`, {})

  return data
}

export type AddEventItemService = (tripId: string, body: AddEventItemRequest) => Promise<{ itemId: string }>

export const addEventItemService: AddEventItemService = async (tripId, body) => {
  const { data } = await eztripApi.post(`/trips/${tripId}/events`, body)

  return data
}

export type UpdateEventItemService = (tripId: string, itemId: string, body: AddEventItemRequest) => Promise<void>

export const updateEventItemService: UpdateEventItemService = async (tripId, itemId, body) => {
  await eztripApi.put(`/trips/${tripId}/events/${itemId}`, body)
}

export type DeleteEventItemService = (tripId: string, itemId: string) => Promise<void>

export const deleteEventItemService: DeleteEventItemService = async (tripId, itemId) => {
  await eztripApi.delete(`/trips/${tripId}/events/${itemId}`)
}

export type AddEventParticipantsService = (
  tripId: string,
  eventId: string,
  body: AddEventParticipantsRequest,
) => Promise<void>

export const addEventParticipantsService: AddEventParticipantsService = async (tripId, eventId, body) => {
  await eztripApi.post(`/trips/${tripId}/events/${eventId}/participants`, body)
}

export type RemoveEventParticipantService = (tripId: string, eventId: string, userId: string) => Promise<void>

export const removeEventParticipantService: RemoveEventParticipantService = async (tripId, eventId, userId) => {
  await eztripApi.delete(`/trips/${tripId}/events/${eventId}/participants/${userId}`)
}

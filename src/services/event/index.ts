import type { AvgCost, EventDetail, EventSummary } from '@/types/event-types'
import { eztripApi } from '../eztrip-api'

export type GetEventsService = (tripId: string, signal: AbortSignal) => Promise<EventSummary[]>

export const getEventsService: GetEventsService = async (tripId, signal) => {
  const { data } = await eztripApi.get(`/trips/${tripId}/events`, { signal })

  return data?.events ?? []
}

export type GetEventByIdService = (tripId: string, eventId: string, signal: AbortSignal) => Promise<EventDetail>

export const getEventByIdService: GetEventByIdService = async (tripId, eventId, signal) => {
  const { data } = await eztripApi.get(`/trips/${tripId}/events/${eventId}`, { signal })

  return { event: data.event, expenses: data?.expenses ?? [] }
}

export type GenerateEventsRequest = {
  startAt: string
  endAt: string
  eventsPerDay: number
  eventTypes: string[]
}

export type GenerateEventsService = (tripId: string, body: GenerateEventsRequest) => Promise<{ tripId: string }>

export const generateEventsService: GenerateEventsService = async (tripId, body) => {
  const { data } = await eztripApi.post(`/trips/${tripId}/events/generate`, body)

  return data
}

export type AddEventRequest = {
  startAt: string
  endAt?: string
  name: string
  address?: string
  description?: string
  avgCost?: AvgCost
  activityType?: string
  participantIds?: string[]
}

export type AddEventService = (tripId: string, body: AddEventRequest) => Promise<{ itemId: string }>

export const addEventService: AddEventService = async (tripId, body) => {
  const { data } = await eztripApi.post(`/trips/${tripId}/events`, body)

  return data
}

export type UpdateEventRequest = {
  startAt: string
  endAt?: string
  name: string
  address?: string
  description?: string
  avgCost?: AvgCost
  activityType?: string
}

export type UpdateEventService = (tripId: string, eventId: string, body: UpdateEventRequest) => Promise<void>

export const updateEventService: UpdateEventService = async (tripId, eventId, body) => {
  await eztripApi.put(`/trips/${tripId}/events/${eventId}`, body)
}

export type DeleteEventService = (tripId: string, eventId: string) => Promise<void>

export const deleteEventService: DeleteEventService = async (tripId, eventId) => {
  await eztripApi.delete(`/trips/${tripId}/events/${eventId}`)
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

export type AddEventParticipantsRequest = {
  userIds: string[]
}

import type { ExpenseSummary } from '@/types/expense-types'
import { eztripApi } from '../eztrip-api'

export type GetExpensesService = (params: { tripId: string }, signal: AbortSignal) => Promise<ExpenseSummary[]>

export const getExpensesService: GetExpensesService = async ({ tripId }, signal) => {
  const { data } = await eztripApi.get(`/trips/${tripId}/expenses`, { signal })

  return data
}

export type GetExpenseByIdService = (params: { tripId: string; expenseId: string }, signal: AbortSignal) => Promise<ExpenseSummary>

export const getExpenseByIdService: GetExpenseByIdService = async ({ tripId, expenseId }, signal) => {
  const { data } = await eztripApi.get(`/trips/${tripId}/expenses/${expenseId}`, { signal })

  return data
}

type AddExpenseRequest = {
  tripId: string
  title: string
  description: string
  category: string
  totalAmount: number
  currency: string
  participantIds: string[]
}

export type AddExpenseService = (body: AddExpenseRequest) => Promise<void>

export const addExpenseService: AddExpenseService = async ({ tripId, ...body }) => {
  await eztripApi.post(`/trips/${tripId}/expenses`, body)
}

type AddExpenseFromEventRequest = {
  tripId: string
  eventId: string
  title: string
  description: string
  category: string
  totalAmount: number
  currency: string
}

type AddExpenseFromEventResponse = {
  expenseId: string
}

export type AddExpenseFromEventService = (body: AddExpenseFromEventRequest) => Promise<AddExpenseFromEventResponse>

export const addExpenseFromEventService: AddExpenseFromEventService = async ({ tripId, eventId, ...body }) => {
  const { data } = await eztripApi.post(`/trips/${tripId}/expenses/from-event`, {
    ...body,
    eventId,
  })

  return data
}

type DeleteExpenseRequest = {
  tripId: string
  expenseId: string
}

export type DeleteExpenseService = (params: DeleteExpenseRequest) => Promise<void>

export const deleteExpenseService: DeleteExpenseService = async ({ tripId, expenseId }) => {
  await eztripApi.delete(`/trips/${tripId}/expenses/${expenseId}`)
}

type UpdateExpenseRequest = {
  tripId: string
  expenseId: string
  title: string
  description: string
  category: string
  totalAmount: number
  currency: string
  paidByUserId: string
  participantIds: string[]
}

export type UpdateExpenseService = (body: UpdateExpenseRequest) => Promise<void>

export const updateExpenseService: UpdateExpenseService = async ({ tripId, expenseId, ...body }) => {
  await eztripApi.put(`/trips/${tripId}/expenses/${expenseId}`, body)
}

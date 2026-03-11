import axios from 'axios'
import type { AddRoadmapItemRequest, Roadmap } from '@/types/roadmap-types'
import { eztripApi } from '../eztrip-api'

export type GetRoadmapService = (tripId: string, signal: AbortSignal) => Promise<Roadmap | null>

export const getRoadmapService: GetRoadmapService = async (tripId, signal) => {
  try {
    const { data } = await eztripApi.get(`/trips/${tripId}/roadmap`, { signal })

    return data
  } catch (error) {
    if (axios.isAxiosError(error) && error.response?.status === 404) {
      return null
    }

    throw error
  }
}

export type GenerateRoadmapService = (tripId: string) => Promise<Roadmap>

export const generateRoadmapService: GenerateRoadmapService = async tripId => {
  const { data } = await eztripApi.post(`/trips/${tripId}/roadmap`)

  return data
}

export type AddRoadmapItemService = (tripId: string, body: AddRoadmapItemRequest) => Promise<void>

export const addRoadmapItemService: AddRoadmapItemService = async (tripId, body) => {
  await eztripApi.post(`/trips/${tripId}/roadmap/items`, body)
}

export type UpdateRoadmapItemService = (tripId: string, itemId: string, body: AddRoadmapItemRequest) => Promise<void>

export const updateRoadmapItemService: UpdateRoadmapItemService = async (tripId, itemId, body) => {
  await eztripApi.put(`/trips/${tripId}/roadmap/items/${itemId}`, body)
}

export type DeleteRoadmapItemService = (tripId: string, itemId: string) => Promise<void>

export const deleteRoadmapItemService: DeleteRoadmapItemService = async (tripId, itemId) => {
  await eztripApi.delete(`/trips/${tripId}/roadmap/items/${itemId}`)
}

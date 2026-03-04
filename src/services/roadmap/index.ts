import axios from 'axios'
import type { Roadmap } from '@/types/roadmap-types'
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

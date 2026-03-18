import { z } from 'zod'
import type { PackingList } from '@/types/packing.types'
import { eztripApi } from '../eztrip-api'

export type GetPackingListService = (tripId: string, signal: AbortSignal) => Promise<PackingList>

export const getPackingListService: GetPackingListService = async (tripId, signal) => {
  const { data } = await eztripApi.get(`/trips/${tripId}/packing-lists`, { signal })

  return data
}

const categoryPayloadSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1).max(255),
  templateKey: z.string().min(1).optional(),
  sortOrder: z.number().int().nonnegative().optional(),
})

const itemPayloadSchema = z.object({
  id: z.string().min(1),
  title: z.string().max(2000),
  checked: z.boolean(),
  sortOrder: z.number().int().nonnegative().optional(),
})

const patchOperationSchema = z.discriminatedUnion('type', [
  z.object({
    type: z.literal('category.create'),
    category: categoryPayloadSchema,
  }),
  z.object({
    type: z.literal('category.delete'),
    categoryId: z.string().min(1),
  }),
  z.object({
    type: z.literal('item.upsert'),
    categoryId: z.string().min(1),
    item: itemPayloadSchema,
  }),
  z.object({
    type: z.literal('item.delete'),
    categoryId: z.string().min(1),
    itemId: z.string().min(1),
  }),
  z.object({
    type: z.literal('template.apply'),
    categories: z.array(
      z.object({
        id: z.string().min(1),
        name: z.string().min(1).max(255),
        templateKey: z.string().min(1).optional(),
        sortOrder: z.number().int().nonnegative().optional(),
        items: z.array(itemPayloadSchema),
      }),
    ),
  }),
])

const patchRequestSchema = z.object({
  tripId: z.uuidv7(),
  baseVersion: z.number().int().nonnegative().optional(),
  operations: z.array(patchOperationSchema).min(1),
})

export type PackingPatchOperation = z.infer<typeof patchOperationSchema>

export type PatchPackingListServiceRequest = {
  tripId: string
  baseVersion: number
  operations: PackingPatchOperation[]
}

export type PatchPackingListServiceResponse = {
  appliedVersion: number
  conflictHint: boolean
}

export type PatchPackingListService = (body: PatchPackingListServiceRequest) => Promise<PatchPackingListServiceResponse>

export const patchPackingListService: PatchPackingListService = async ({ tripId, ...body }) => {
  const parsedRequest = patchRequestSchema.parse(body)

  const { data } = await eztripApi.patch(`/trips/${tripId}/packing-lists`, parsedRequest)

  return data
}

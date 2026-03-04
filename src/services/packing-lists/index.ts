import { z } from 'zod'
import type { PackingCategory, PackingItem, PackingList } from '@/types/packing.types'

const MOCK_LOADING_DELAY_IN_MS = 450

const applyMockLoadingDelay = async () => {
  if (!import.meta.env.DEV) {
    return
  }

  await new Promise(resolve => setTimeout(resolve, MOCK_LOADING_DELAY_IN_MS))
}

const categoryPayloadSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1).max(255),
  iconKey: z.string().min(1).optional(),
  isCustom: z.boolean().optional(),
  sortOrder: z.number().int().nonnegative().optional(),
})

const itemPayloadSchema = z.object({
  id: z.string().min(1),
  title: z.string().max(2000),
  checked: z.boolean(),
  quantity: z.number().int().positive().optional(),
  sortOrder: z.number().int().nonnegative().optional(),
})

const patchOperationSchema = z.discriminatedUnion('type', [
  z.object({
    type: z.literal('category.create'),
    category: categoryPayloadSchema,
  }),
  z.object({
    type: z.literal('category.update'),
    categoryId: z.string().min(1),
    name: z.string().min(1).max(255).optional(),
    iconKey: z.string().min(1).optional(),
    sortOrder: z.number().int().nonnegative().optional(),
  }),
  z.object({
    type: z.literal('category.delete'),
    categoryId: z.string().min(1),
  }),
  z.object({
    type: z.literal('category.reorder'),
    categoryOrder: z.array(z.string().min(1)),
  }),
  z.object({
    type: z.literal('item.create'),
    categoryId: z.string().min(1),
    item: itemPayloadSchema,
  }),
  z.object({
    type: z.literal('item.update'),
    categoryId: z.string().min(1),
    itemId: z.string().min(1),
    title: z.string().max(2000).optional(),
    checked: z.boolean().optional(),
    quantity: z.number().int().positive().optional(),
    sortOrder: z.number().int().nonnegative().optional(),
  }),
  z.object({
    type: z.literal('item.toggle'),
    categoryId: z.string().min(1),
    itemId: z.string().min(1),
    checked: z.boolean(),
  }),
  z.object({
    type: z.literal('item.delete'),
    categoryId: z.string().min(1),
    itemId: z.string().min(1),
  }),
  z.object({
    type: z.literal('item.reorder'),
    categoryId: z.string().min(1),
    itemOrder: z.array(z.string().min(1)),
  }),
  z.object({
    type: z.literal('template.apply'),
    categories: z.array(
      z.object({
        id: z.string().min(1),
        name: z.string().min(1).max(255),
        iconKey: z.string().min(1).optional(),
        isCustom: z.boolean().optional(),
        sortOrder: z.number().int().nonnegative().optional(),
        items: z.array(itemPayloadSchema),
      }),
    ),
  }),
])

const patchRequestSchema = z.object({
  baseVersion: z.number().int().nonnegative().optional(),
  operations: z.array(patchOperationSchema).min(1),
})

const patchResponseSchema = z.object({
  appliedVersion: z.number().int().nonnegative(),
  conflictHint: z.boolean().optional(),
  serverState: z
    .object({
      packingListId: z.string(),
      tripId: z.string(),
      version: z.number().int().nonnegative(),
    })
    .optional(),
})

export type PackingPatchOperation = z.infer<typeof patchOperationSchema>
export type PatchPackingListServiceRequest = z.infer<typeof patchRequestSchema>
export type PatchPackingListServiceResponse = z.infer<typeof patchResponseSchema>

type PersistedPackingItem = PackingItem & {
  deletedAt: string | null
}

type PersistedPackingCategory = Omit<PackingCategory, 'items'> & {
  deletedAt: string | null
  items: PersistedPackingItem[]
}

type PersistedPackingList = {
  id: string
  tripId: string
  version: number
  metadataJson: Record<string, unknown> | null
  categories: PersistedPackingCategory[]
  createdAt: string
  updatedAt: string
}

const packingStoreByTripId = new Map<string, PersistedPackingList>()

const buildEmptyPersistedPackingList = (tripId: string): PersistedPackingList => {
  const now = new Date().toISOString()

  return {
    id: `packing-${tripId}`,
    tripId,
    version: 1,
    metadataJson: null,
    categories: [],
    createdAt: now,
    updatedAt: now,
  }
}

const sortByOrder = <T extends { sortOrder?: number }>(items: T[]) => {
  return [...items].sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0))
}

const toPublicPackingList = (persisted: PersistedPackingList): PackingList => {
  return {
    id: persisted.id,
    tripId: persisted.tripId,
    version: persisted.version,
    tripName: 'Packing list',
    metadataJson: persisted.metadataJson,
    categories: sortByOrder(persisted.categories)
      .filter(category => !category.deletedAt)
      .map(category => ({
        id: category.id,
        name: category.name,
        iconKey: category.iconKey,
        isCustom: category.isCustom,
        sortOrder: category.sortOrder,
        items: sortByOrder(category.items)
          .filter(item => !item.deletedAt)
          .map(item => ({
            id: item.id,
            title: item.title,
            checked: item.checked,
            quantity: item.quantity,
            sortOrder: item.sortOrder,
          })),
      })),
  }
}

const getOrCreatePersistedPackingListByTripId = (tripId: string) => {
  const current = packingStoreByTripId.get(tripId)
  if (current) {
    return current
  }

  const created = buildEmptyPersistedPackingList(tripId)
  packingStoreByTripId.set(tripId, created)
  return created
}

const findPersistedPackingListById = (packingListId: string): PersistedPackingList | undefined => {
  for (const list of packingStoreByTripId.values()) {
    if (list.id === packingListId) {
      return list
    }
  }

  return undefined
}

const applyOperation = (state: PersistedPackingList, operation: PackingPatchOperation) => {
  if (operation.type === 'category.create') {
    const existing = state.categories.find(category => category.id === operation.category.id)
    if (existing) {
      existing.deletedAt = null
      existing.name = operation.category.name
      existing.iconKey = operation.category.iconKey
      existing.isCustom = operation.category.isCustom
      existing.sortOrder = operation.category.sortOrder
      return
    }

    state.categories.push({
      id: operation.category.id,
      name: operation.category.name,
      iconKey: operation.category.iconKey,
      isCustom: operation.category.isCustom,
      sortOrder: operation.category.sortOrder,
      items: [],
      deletedAt: null,
    })
    return
  }

  if (operation.type === 'category.update') {
    const category = state.categories.find(item => item.id === operation.categoryId && !item.deletedAt)
    if (!category) {
      return
    }

    if (operation.name !== undefined) {
      category.name = operation.name
    }
    if (operation.iconKey !== undefined) {
      category.iconKey = operation.iconKey
    }
    if (operation.sortOrder !== undefined) {
      category.sortOrder = operation.sortOrder
    }
    return
  }

  if (operation.type === 'category.delete') {
    const category = state.categories.find(item => item.id === operation.categoryId)
    if (category) {
      category.deletedAt = new Date().toISOString()
    }
    return
  }

  if (operation.type === 'category.reorder') {
    operation.categoryOrder.forEach((categoryId, index) => {
      const category = state.categories.find(item => item.id === categoryId && !item.deletedAt)
      if (category) {
        category.sortOrder = index
      }
    })
    return
  }

  if (operation.type === 'template.apply') {
    state.categories = operation.categories.map((category, categoryIndex) => ({
      id: category.id,
      name: category.name,
      iconKey: category.iconKey,
      isCustom: category.isCustom,
      sortOrder: category.sortOrder ?? categoryIndex,
      deletedAt: null,
      items: category.items.map((item, itemIndex) => ({
        id: item.id,
        title: item.title,
        checked: item.checked,
        quantity: item.quantity,
        sortOrder: item.sortOrder ?? itemIndex,
        deletedAt: null,
      })),
    }))
    return
  }

  const category = state.categories.find(item => item.id === operation.categoryId && !item.deletedAt)
  if (!category) {
    return
  }

  if (operation.type === 'item.create') {
    const existingItem = category.items.find(item => item.id === operation.item.id)
    if (existingItem) {
      existingItem.title = operation.item.title
      existingItem.checked = operation.item.checked
      existingItem.quantity = operation.item.quantity
      existingItem.sortOrder = operation.item.sortOrder
      existingItem.deletedAt = null
      return
    }

    category.items.push({
      id: operation.item.id,
      title: operation.item.title,
      checked: operation.item.checked,
      quantity: operation.item.quantity,
      sortOrder: operation.item.sortOrder,
      deletedAt: null,
    })
    return
  }

  const item = category.items.find(entry => entry.id === operation.itemId)
  if (!item) {
    if (operation.type === 'item.update') {
      category.items.push({
        id: operation.itemId,
        title: operation.title ?? '',
        checked: operation.checked ?? false,
        quantity: operation.quantity,
        sortOrder: operation.sortOrder ?? category.items.length,
        deletedAt: null,
      })
    }
    return
  }

  if (operation.type === 'item.update') {
    if (operation.title !== undefined) {
      item.title = operation.title
    }
    if (operation.checked !== undefined) {
      item.checked = operation.checked
    }
    if (operation.quantity !== undefined) {
      item.quantity = operation.quantity
    }
    if (operation.sortOrder !== undefined) {
      item.sortOrder = operation.sortOrder
    }
    item.deletedAt = null
    return
  }

  if (operation.type === 'item.toggle') {
    item.checked = operation.checked
    item.deletedAt = null
    return
  }

  if (operation.type === 'item.delete') {
    item.deletedAt = new Date().toISOString()
    return
  }

  if (operation.type === 'item.reorder') {
    operation.itemOrder.forEach((itemId, index) => {
      const itemToSort = category.items.find(current => current.id === itemId && !current.deletedAt)
      if (itemToSort) {
        itemToSort.sortOrder = index
      }
    })
  }
}

export const getPackingListService = async (tripId: string, signal: AbortSignal): Promise<PackingList> => {
  await applyMockLoadingDelay()

  if (signal.aborted) {
    throw new DOMException('Aborted', 'AbortError')
  }

  const persisted = getOrCreatePersistedPackingListByTripId(tripId)
  return toPublicPackingList(persisted)
}

export const patchPackingListService = async (
  packingListId: string,
  body: PatchPackingListServiceRequest,
): Promise<PatchPackingListServiceResponse> => {
  await applyMockLoadingDelay()

  const parsedRequest = patchRequestSchema.parse(body)
  const persisted = findPersistedPackingListById(packingListId)

  if (!persisted) {
    throw new Error('Packing list not found')
  }

  const conflictHint = parsedRequest.baseVersion !== undefined && parsedRequest.baseVersion < persisted.version

  for (const operation of parsedRequest.operations) {
    applyOperation(persisted, operation)
  }

  persisted.version += 1
  persisted.updatedAt = new Date().toISOString()

  return patchResponseSchema.parse({
    appliedVersion: persisted.version,
    conflictHint,
    serverState: {
      packingListId: persisted.id,
      tripId: persisted.tripId,
      version: persisted.version,
    },
  })
}

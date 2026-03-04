import { useQueryClient } from '@tanstack/react-query'
import {
  BoxIcon,
  CoffeeIcon,
  HeartHandshakeIcon,
  HeartPlusIcon,
  IdCardIcon,
  MonitorSmartphoneIcon,
  ShirtIcon,
} from 'lucide-react'
import type React from 'react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useGetPackingList } from '@/hooks/actions/use-get-packing-list'
import { usePatchPackingList } from '@/hooks/actions/use-patch-packing-list'
import type { PackingPatchOperation } from '@/services/packing-lists'
import type { PackingCategory, PackingList } from '@/types/packing.types'
import { QueryKeys } from '@/types/query-keys'

type SyncState = 'idle' | 'saving' | 'synced' | 'retrying' | 'error'

type CategoryTemplate = {
  id: string
  nameKey: string
  defaultItemKeys: string[]
  icon: React.ElementType
}

const AUTOSAVE_DEBOUNCE_MS = 600
const MAX_AUTOSAVE_RETRY_ATTEMPTS = 3

const categoryTemplates: CategoryTemplate[] = [
  {
    id: 'docs',
    nameKey: 'Documents',
    defaultItemKeys: ['Passport', 'ID card', 'Tickets'],
    icon: IdCardIcon,
  },
  {
    id: 'clothing',
    nameKey: 'Clothing',
    defaultItemKeys: ['T-shirts', 'Jeans', 'Jacket', 'Socks'],
    icon: ShirtIcon,
  },
  {
    id: 'toiletries',
    nameKey: 'Toiletries',
    defaultItemKeys: ['Toothbrush', 'Soap', 'Shampoo'],
    icon: HeartHandshakeIcon,
  },
  {
    id: 'electronics',
    nameKey: 'Electronics',
    defaultItemKeys: ['Phone', 'Charger', 'Headphones'],
    icon: MonitorSmartphoneIcon,
  },
  {
    id: 'food',
    nameKey: 'Food & Snacks',
    defaultItemKeys: ['Water bottle', 'Snacks'],
    icon: CoffeeIcon,
  },
  {
    id: 'health',
    nameKey: 'Health & Safety',
    defaultItemKeys: ['First aid kit', 'Masks'],
    icon: HeartPlusIcon,
  },
  {
    id: 'others',
    nameKey: 'Others',
    defaultItemKeys: ['Umbrella', 'Travel pillow'],
    icon: BoxIcon,
  },
]

const sleep = async (ms: number) => new Promise(resolve => setTimeout(resolve, ms))

const getItemTitleDebounceKey = (categoryId: string, itemId: string) => `item.update.title:${categoryId}:${itemId}`

type DebouncedOperationEntry = {
  operation: PackingPatchOperation
  timeoutId: ReturnType<typeof setTimeout>
}

type UsePackingViewModelParams = {
  tripId: string
  tripName?: string
  startAt?: Date
  endAt?: Date
}

export function usePackingViewModel({ tripId, tripName, startAt, endAt }: UsePackingViewModelParams) {
  const { t } = useTranslation()
  const queryClient = useQueryClient()
  const { packingList, isPackingListLoading } = useGetPackingList({ tripId })
  const patchMutation = usePatchPackingList()

  const [packing, setPacking] = useState<PackingList>(() => buildInitialPacking(tripId, tripName ?? t('Packing list')))
  const [syncState, setSyncState] = useState<SyncState>('idle')

  const listIdRef = useRef<string | null>(null)
  const versionRef = useRef<number>(0)
  const hasHydratedRef = useRef(false)
  const queueRef = useRef<PackingPatchOperation[]>([])
  const isProcessingQueueRef = useRef(false)
  const syncedStateTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const debouncedOperationsRef = useRef<Map<string, DebouncedOperationEntry>>(new Map())
  const flushAllDebouncedOperationsRef = useRef<() => void>(() => {})

  const setSyncedState = () => {
    if (syncedStateTimeoutRef.current) {
      clearTimeout(syncedStateTimeoutRef.current)
    }

    setSyncState('synced')

    syncedStateTimeoutRef.current = setTimeout(() => {
      setSyncState(current => (current === 'synced' ? 'idle' : current))
      syncedStateTimeoutRef.current = null
    }, 1200)
  }

  const triggerQueueProcessing = async () => {
    if (isProcessingQueueRef.current) {
      return
    }

    const listId = listIdRef.current
    if (!listId || queueRef.current.length === 0) {
      return
    }

    isProcessingQueueRef.current = true

    while (queueRef.current.length > 0) {
      const batch = queueRef.current.splice(0)
      let saveCompleted = false

      for (let attempt = 1; attempt <= MAX_AUTOSAVE_RETRY_ATTEMPTS; attempt++) {
        try {
          setSyncState(attempt === 1 ? 'saving' : 'retrying')

          const response = await patchMutation.mutateAsync({
            packingListId: listId,
            body: {
              baseVersion: versionRef.current,
              operations: batch,
            },
          })

          versionRef.current = response.appliedVersion
          saveCompleted = true

          if (response.conflictHint) {
            queryClient.invalidateQueries({ queryKey: [QueryKeys.GetPackingList, tripId] })
          }

          setSyncedState()
          break
        } catch {
          if (attempt === MAX_AUTOSAVE_RETRY_ATTEMPTS) {
            queueRef.current = [...batch, ...queueRef.current]
            setSyncState('error')
          } else {
            await sleep(500 * 2 ** (attempt - 1))
          }
        }
      }

      if (!saveCompleted) {
        break
      }
    }

    isProcessingQueueRef.current = false
  }

  const enqueueImmediateOperation = (operation: PackingPatchOperation) => {
    queueRef.current.push(operation)
    void triggerQueueProcessing()
  }

  const scheduleDebouncedOperation = (debounceKey: string, operation: PackingPatchOperation) => {
    const existing = debouncedOperationsRef.current.get(debounceKey)
    if (existing) {
      clearTimeout(existing.timeoutId)
    }

    const timeoutId = setTimeout(() => {
      debouncedOperationsRef.current.delete(debounceKey)
      queueRef.current.push(operation)
      void triggerQueueProcessing()
    }, AUTOSAVE_DEBOUNCE_MS)

    debouncedOperationsRef.current.set(debounceKey, { operation, timeoutId })
  }

  const flushDebouncedOperationByKey = (debounceKey: string) => {
    const entry = debouncedOperationsRef.current.get(debounceKey)
    if (!entry) {
      return
    }

    clearTimeout(entry.timeoutId)
    debouncedOperationsRef.current.delete(debounceKey)
    queueRef.current.push(entry.operation)
    void triggerQueueProcessing()
  }

  const flushAllDebouncedOperations = () => {
    for (const entry of debouncedOperationsRef.current.values()) {
      clearTimeout(entry.timeoutId)
      queueRef.current.push(entry.operation)
    }

    debouncedOperationsRef.current.clear()
    void triggerQueueProcessing()
  }

  flushAllDebouncedOperationsRef.current = flushAllDebouncedOperations

  const retrySync = () => {
    flushAllDebouncedOperations()
    void triggerQueueProcessing()
  }

  useEffect(() => {
    if (!packingList) {
      return
    }

    listIdRef.current = packingList.id

    if (!hasHydratedRef.current || packingList.version > versionRef.current) {
      versionRef.current = packingList.version
      hasHydratedRef.current = true
      setPacking({
        ...packingList,
        tripName: tripName ?? packingList.tripName,
      })
    }
  }, [packingList, tripName])

  useEffect(() => {
    if (!tripName) {
      return
    }

    setPacking(prev => ({ ...prev, tripName }))
  }, [tripName])

  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        flushAllDebouncedOperationsRef.current()
      }
    }

    const handleBeforeUnload = () => {
      flushAllDebouncedOperationsRef.current()
    }

    document.addEventListener('visibilitychange', handleVisibilityChange)
    window.addEventListener('beforeunload', handleBeforeUnload)

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange)
      window.removeEventListener('beforeunload', handleBeforeUnload)

      flushAllDebouncedOperationsRef.current()

      if (syncedStateTimeoutRef.current) {
        clearTimeout(syncedStateTimeoutRef.current)
      }

      for (const entry of debouncedOperationsRef.current.values()) {
        clearTimeout(entry.timeoutId)
      }

      debouncedOperationsRef.current.clear()
    }
  }, [])

  const toggleItem = (categoryId: string, itemId: string) => {
    let nextCheckedValue: boolean | null = null

    setPacking(prev => ({
      ...prev,
      categories: prev.categories.map(category =>
        category.id !== categoryId
          ? category
          : {
              ...category,
              items: category.items.map(item => {
                if (item.id !== itemId) {
                  return item
                }

                nextCheckedValue = !item.checked
                return {
                  ...item,
                  checked: !item.checked,
                }
              }),
            },
      ),
    }))

    if (nextCheckedValue === null) {
      return
    }

    enqueueImmediateOperation({
      type: 'item.toggle',
      categoryId,
      itemId,
      checked: nextCheckedValue,
    })
  }

  const updateItemTitle = (categoryId: string, itemId: string, title: string) => {
    let operation: PackingPatchOperation | null = null
    let debounceKey: string | null = null

    setPacking(prev => ({
      ...prev,
      categories: prev.categories.map(category => {
        if (category.id !== categoryId) {
          return category
        }

        let previousTitle = ''

        const itemsWithUpdatedTitle = category.items.map(item => {
          if (item.id !== itemId) {
            return item
          }

          previousTitle = item.title

          return {
            ...item,
            title,
          }
        })

        const previousTrimmedTitle = previousTitle.trim()
        const nextTrimmedTitle = title.trim()

        if (previousTrimmedTitle && !nextTrimmedTitle) {
          operation = {
            type: 'item.delete',
            categoryId,
            itemId,
          }
        } else if (nextTrimmedTitle && previousTrimmedTitle !== nextTrimmedTitle) {
          operation = {
            type: 'item.update',
            categoryId,
            itemId,
            title: nextTrimmedTitle,
          }
          debounceKey = getItemTitleDebounceKey(categoryId, itemId)
        }

        return {
          ...category,
          items: normalizeItems(itemsWithUpdatedTitle),
        }
      }),
    }))

    if (!operation) {
      return
    }

    if (operation.type === 'item.delete') {
      enqueueImmediateOperation(operation)
      return
    }

    if (debounceKey) {
      scheduleDebouncedOperation(debounceKey, operation)
    }
  }

  const flushItemTitle = (categoryId: string, itemId: string) => {
    flushDebouncedOperationByKey(getItemTitleDebounceKey(categoryId, itemId))
  }
  const removeItem = (categoryId: string, itemId: string) => {
    let removedNonEmptyItem = false

    setPacking(prev => ({
      ...prev,
      categories: prev.categories.map(category => {
        if (category.id !== categoryId) {
          return category
        }

        const removedItem = category.items.find(item => item.id === itemId)
        removedNonEmptyItem = Boolean(removedItem?.title.trim())

        return {
          ...category,
          items: normalizeItems(category.items.filter(item => item.id !== itemId)),
        }
      }),
    }))

    if (!removedNonEmptyItem) {
      return
    }

    enqueueImmediateOperation({
      type: 'item.delete',
      categoryId,
      itemId,
    })
  }

  const removeCategory = (categoryId: string) => {
    setPacking(prev => ({
      ...prev,
      categories: prev.categories.filter(category => category.id !== categoryId),
    }))

    enqueueImmediateOperation({
      type: 'category.delete',
      categoryId,
    })
  }

  const addPredefinedCategory = (templateId: string) => {
    const selectedTemplate = categoryTemplates.find(template => template.id === templateId)
    if (!selectedTemplate) {
      return null
    }

    if (packing.categories.some(category => category.id === selectedTemplate.id)) {
      return null
    }

    const categoryId = selectedTemplate.id
    const nextSortOrder = packing.categories.length

    setPacking(prev => ({
      ...prev,
      categories: [
        ...prev.categories,
        {
          id: categoryId,
          name: t(selectedTemplate.nameKey),
          iconKey: selectedTemplate.id,
          isCustom: false,
          sortOrder: nextSortOrder,
          items: [{ id: crypto.randomUUID(), title: '', checked: false }],
        },
      ],
    }))

    enqueueImmediateOperation({
      type: 'category.create',
      category: {
        id: categoryId,
        name: t(selectedTemplate.nameKey),
        iconKey: selectedTemplate.id,
        isCustom: false,
        sortOrder: nextSortOrder,
      },
    })

    return categoryId
  }

  const addCustomCategory = (name: string) => {
    const trimmedName = name.trim()
    if (!trimmedName) {
      return null
    }

    const categoryId = `custom-${crypto.randomUUID()}`
    const nextSortOrder = packing.categories.length

    setPacking(prev => ({
      ...prev,
      categories: [
        ...prev.categories,
        {
          id: categoryId,
          name: trimmedName,
          iconKey: 'custom',
          isCustom: true,
          sortOrder: nextSortOrder,
          items: [{ id: crypto.randomUUID(), title: '', checked: false }],
        },
      ],
    }))

    enqueueImmediateOperation({
      type: 'category.create',
      category: {
        id: categoryId,
        name: trimmedName,
        iconKey: 'custom',
        isCustom: true,
        sortOrder: nextSortOrder,
      },
    })

    return categoryId
  }

  const applyStarterTemplate = () => {
    if (packing.categories.length > 0) {
      return null
    }

    const templatePayloadCategories = categoryTemplates.map((template, categoryIndex) => ({
      id: template.id,
      name: t(template.nameKey),
      iconKey: template.id,
      isCustom: false,
      sortOrder: categoryIndex,
      items: template.defaultItemKeys.map((itemKey, itemIndex) => ({
        id: crypto.randomUUID(),
        title: t(itemKey),
        checked: false,
        sortOrder: itemIndex,
      })),
    }))

    const templateLocalCategories: PackingCategory[] = templatePayloadCategories.map(category => ({
      id: category.id,
      name: category.name,
      iconKey: category.iconKey,
      isCustom: false,
      sortOrder: category.sortOrder,
      items: ensureTrailingEmptyItem(
        category.items.map(item => ({
          id: item.id,
          title: item.title,
          checked: item.checked,
          sortOrder: item.sortOrder,
        })),
      ),
    }))

    setPacking(prev => ({
      ...prev,
      categories: [...prev.categories, ...templateLocalCategories],
    }))

    enqueueImmediateOperation({
      type: 'template.apply',
      categories: templatePayloadCategories,
    })

    return templateLocalCategories.at(0)?.id ?? null
  }

  const hasAnyCategory = packing.categories.length > 0

  const totalCount = useMemo(() => {
    return packing.categories.flatMap(category => category.items).filter(item => item.title.trim()).length
  }, [packing.categories])

  const checkedCount = useMemo(() => {
    return packing.categories.flatMap(category => category.items).filter(item => item.title.trim() && item.checked)
      .length
  }, [packing.categories])

  const remainingTimeLabel = useMemo(() => {
    if (!startAt || !endAt) {
      return t('No date')
    }

    const now = new Date()
    const startDate = new Date(startAt)
    const endDate = new Date(endAt)

    const HOUR_IN_MS = 1000 * 60 * 60
    const DAY_IN_MS = HOUR_IN_MS * 24

    const formatDiff = (ms: number) => {
      const days = Math.floor(ms / DAY_IN_MS)
      if (days >= 1) {
        return t('{{count}} {{unit}}', {
          count: days,
          unit: days > 1 ? t('days') : t('day'),
        })
      }

      const hours = Math.max(1, Math.floor(ms / HOUR_IN_MS))
      return t('{{count}} {{unit}}', {
        count: hours,
        unit: hours > 1 ? t('hours') : t('hour'),
      })
    }

    if (now < startDate) {
      return t('{{time}} left', { time: formatDiff(startDate.getTime() - now.getTime()) })
    }

    if (now <= endDate) {
      return t('In progress · {{time}} to end', { time: formatDiff(endDate.getTime() - now.getTime()) })
    }

    return t('Trip ended')
  }, [startAt, endAt, t])

  return {
    packing,
    checkedCount,
    totalCount,
    hasAnyCategory,
    remainingTimeLabel,
    syncState,
    isPackingLoading: isPackingListLoading,
    toggleItem,
    updateItemTitle,
    flushItemTitle,
    removeItem,
    removeCategory,
    addPredefinedCategory,
    addCustomCategory,
    applyStarterTemplate,
    retrySync,
  }
}

function ensureTrailingEmptyItem(items: PackingCategory['items']): PackingCategory['items'] {
  if (!items.length) {
    return [{ id: crypto.randomUUID(), title: '', checked: false }]
  }

  const lastItem = items[items.length - 1]
  if (lastItem?.title.trim()) {
    return [...items, { id: crypto.randomUUID(), title: '', checked: false }]
  }

  return items
}

function normalizeItems(items: PackingCategory['items']): PackingCategory['items'] {
  const nonEmptyItems = items.filter(item => item.title.trim())
  return ensureTrailingEmptyItem(nonEmptyItems)
}

function buildInitialPacking(tripId: string, tripName: string): PackingList {
  return {
    id: `packing-${tripId}`,
    tripId,
    version: 1,
    tripName,
    daysLeft: 0,
    categories: [],
  }
}

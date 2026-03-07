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
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useGetPackingList } from '@/hooks/actions/use-get-packing-list'
import { usePatchPackingList } from '@/hooks/actions/use-patch-packing-list'
import type { PackingPatchOperation } from '@/services/packing-lists'
import type { PackingCategory, PackingItem, PackingList } from '@/types/packing.types'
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

export function usePackingViewModel({ tripId, startAt, endAt }: UsePackingViewModelParams) {
  const { t } = useTranslation()
  const queryClient = useQueryClient()
  const { packingList, isPackingListLoading } = useGetPackingList({ tripId })
  const patchMutation = usePatchPackingList()

  const [syncState, setSyncState] = useState<SyncState>('idle')

  const versionRef = useRef<number>(0)
  const queueRef = useRef<PackingPatchOperation[]>([])
  const isProcessingQueueRef = useRef(false)
  const syncedStateTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const debouncedOperationsRef = useRef<Map<string, DebouncedOperationEntry>>(new Map())
  const flushAllDebouncedOperationsRef = useRef<() => void>(() => {})

  const setPacking = useCallback(
    (updater: (packingList: PackingList) => PackingList) => {
      queryClient.setQueryData([QueryKeys.GetPackingList, tripId], updater)
    },
    [queryClient, tripId],
  )

  const setSyncedState = useCallback(() => {
    if (syncedStateTimeoutRef.current) {
      clearTimeout(syncedStateTimeoutRef.current)
    }

    setSyncState('synced')

    syncedStateTimeoutRef.current = setTimeout(() => {
      setSyncState(current => (current === 'synced' ? 'idle' : current))
      syncedStateTimeoutRef.current = null
    }, 1200)
  }, [])

  const triggerQueueProcessing = useCallback(async () => {
    if (queueRef.current.length === 0) {
      return
    }

    if (isProcessingQueueRef.current) {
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
            tripId,
            packingListId: packingList?.id ?? '',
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
        } catch (error) {
          console.error(error)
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
  }, [tripId, packingList?.id, patchMutation.mutateAsync, queryClient.invalidateQueries, setSyncedState])

  const enqueueImmediateOperation = useCallback(
    (operation: PackingPatchOperation) => {
      queueRef.current.push(operation)

      triggerQueueProcessing()
    },
    [triggerQueueProcessing],
  )

  const scheduleDebouncedOperation = useCallback(
    (debounceKey: string, operation: PackingPatchOperation) => {
      const existing = debouncedOperationsRef.current.get(debounceKey)

      if (existing) {
        clearTimeout(existing.timeoutId)
      }

      const timeoutId = setTimeout(() => {
        debouncedOperationsRef.current.delete(debounceKey)

        queueRef.current.push(operation)

        triggerQueueProcessing()
      }, AUTOSAVE_DEBOUNCE_MS)

      debouncedOperationsRef.current.set(debounceKey, { operation, timeoutId })
    },
    [triggerQueueProcessing],
  )

  const flushDebouncedOperationByKey = useCallback(
    (debounceKey: string) => {
      const entry = debouncedOperationsRef.current.get(debounceKey)

      if (!entry) {
        return
      }

      clearTimeout(entry.timeoutId)

      debouncedOperationsRef.current.delete(debounceKey)

      queueRef.current.push(entry.operation)

      triggerQueueProcessing()
    },
    [triggerQueueProcessing],
  )

  const flushAllDebouncedOperations = () => {
    for (const entry of debouncedOperationsRef.current.values()) {
      clearTimeout(entry.timeoutId)

      queueRef.current.push(entry.operation)
    }

    debouncedOperationsRef.current.clear()

    triggerQueueProcessing()
  }

  flushAllDebouncedOperationsRef.current = flushAllDebouncedOperations

  const retrySync = () => {
    flushAllDebouncedOperations()

    triggerQueueProcessing()
  }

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

  const toggleItem = useCallback(
    (categoryId: string, itemId: string) => {
      let nextCheckedValue: boolean | null = null

      setPacking(prev => ({
        ...prev,
        categories: prev.categories.map(category => {
          if (category.id !== categoryId) {
            return category
          }

          return {
            ...category,
            items: category.items.map(item => {
              if (item.id !== itemId) {
                return item
              }

              nextCheckedValue = !item.checked

              return {
                ...item,
                checked: nextCheckedValue,
              }
            }),
          }
        }),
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
    },
    [enqueueImmediateOperation, setPacking],
  )

  const updateItemTitle = useCallback(
    (categoryId: string, itemId: string, title: string) => {
      // const _operation: PackingPatchOperation | null = null
      // const _debounceKey: string | null = null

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
            enqueueImmediateOperation({
              type: 'item.delete',
              categoryId,
              itemId,
            })
          } else if (nextTrimmedTitle && previousTrimmedTitle !== nextTrimmedTitle) {
            scheduleDebouncedOperation(getItemTitleDebounceKey(categoryId, itemId), {
              type: 'item.update',
              categoryId,
              itemId,
              title: nextTrimmedTitle,
            })
          }

          return {
            ...category,
            items: ensureTrailingEmptyItem(itemsWithUpdatedTitle),
          }
        }),
      }))
    },
    [enqueueImmediateOperation, scheduleDebouncedOperation, setPacking],
  )

  const flushItemTitle = useCallback(
    (categoryId: string, itemId: string) => {
      flushDebouncedOperationByKey(getItemTitleDebounceKey(categoryId, itemId))
    },
    [flushDebouncedOperationByKey],
  )

  const removeItem = useCallback(
    (categoryId: string, itemId: string) => {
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
            items: ensureTrailingEmptyItem(category.items.filter(item => item.id !== itemId)),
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
    },
    [enqueueImmediateOperation, setPacking],
  )

  const removeCategory = useCallback(
    (categoryId: string) => {
      setPacking(prev => ({
        ...prev,
        categories: prev.categories.filter(category => category.id !== categoryId),
      }))

      enqueueImmediateOperation({
        type: 'category.delete',
        categoryId,
      })
    },
    [enqueueImmediateOperation, setPacking],
  )

  const addPredefinedCategory = (templateId: string) => {
    const selectedTemplate = categoryTemplates.find(template => template.id === templateId)

    if (!selectedTemplate) {
      return null
    }

    const alreadyInTheList = packingList?.categories.some(category => category.id === selectedTemplate.id)

    if (alreadyInTheList) {
      return null
    }

    const categoryId = selectedTemplate.id

    const nextSortOrder = packingList?.categories.length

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
          items: [{ id: crypto.randomUUID(), title: '', checked: false, sortOrder: 0 }],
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
    const nextSortOrder = packingList?.categories.length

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
          items: [{ id: crypto.randomUUID(), title: '', checked: false, sortOrder: 0 }],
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
    if (packingList && packingList?.categories.length > 0) {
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

    enqueueImmediateOperation({
      type: 'template.apply',
      categories: templatePayloadCategories,
    })

    const templateLocalCategories: PackingCategory[] = templatePayloadCategories.map(category => ({
      id: category.id,
      name: category.name,
      iconKey: category.iconKey,
      isCustom: false,
      sortOrder: category.sortOrder,
      items: ensureTrailingEmptyItem(category.items),
    }))

    setPacking(prev => ({
      ...prev,
      categories: [...prev.categories, ...templateLocalCategories],
    }))

    return templateLocalCategories.at(0)?.id ?? null
  }

  const hasAnyCategory = packingList && packingList?.categories.length > 0

  const totalCount = useMemo(() => {
    return packingList?.categories.flatMap(category => category.items).filter(item => item.title.trim()).length ?? 0
  }, [packingList?.categories])

  const checkedCount = useMemo(() => {
    return (
      packingList?.categories.flatMap(category => category.items).filter(item => item.title.trim() && item.checked)
        .length ?? 0
    )
  }, [packingList?.categories])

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
    packing: packingList,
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

function ensureTrailingEmptyItem(items: PackingItem[]): PackingItem[] {
  if (items.length === 0) {
    return [{ id: crypto.randomUUID(), title: '', checked: false }]
  }

  const lastItem = items[items.length - 1]

  if (lastItem?.title.trim().length > 0) {
    return [...items, { id: crypto.randomUUID(), title: '', checked: false }]
  }

  return items
}

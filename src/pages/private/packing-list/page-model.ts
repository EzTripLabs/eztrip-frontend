import { useQueryClient } from '@tanstack/react-query'
import { useParams } from '@tanstack/react-router'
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
import { v7 as uuidv7 } from 'uuid'
import { useGetPackingList } from '@/hooks/actions/use-get-packing-list'
import { useGetTrip } from '@/hooks/actions/use-get-trip'
import { usePatchPackingList } from '@/hooks/actions/use-patch-packing-list'
import type { PackingPatchOperation } from '@/services/packing-lists'
import type { PackingCategory, PackingItem, PackingList } from '@/types/packing.types'
import { QueryKeys } from '@/types/query-keys'

type CategoryTemplate = {
  templateKey: string
  name: string
  defaultItemKeys: string[]
  icon: React.ElementType
}

const AUTOSAVE_DEBOUNCE_MS = 750
const MAX_AUTOSAVE_RETRY_ATTEMPTS = 3

export const categoryTemplates: CategoryTemplate[] = [
  {
    templateKey: 'docs',
    name: 'Documents',
    defaultItemKeys: ['Passport', 'ID card', 'Tickets'],
    icon: IdCardIcon,
  },
  {
    templateKey: 'clothing',
    name: 'Clothing',
    defaultItemKeys: ['T-shirts', 'Jeans', 'Jacket', 'Socks'],
    icon: ShirtIcon,
  },
  {
    templateKey: 'toiletries',
    name: 'Toiletries',
    defaultItemKeys: ['Toothbrush', 'Soap', 'Shampoo'],
    icon: HeartHandshakeIcon,
  },
  {
    templateKey: 'electronics',
    name: 'Electronics',
    defaultItemKeys: ['Phone', 'Charger', 'Headphones'],
    icon: MonitorSmartphoneIcon,
  },
  {
    templateKey: 'food',
    name: 'Food & Snacks',
    defaultItemKeys: ['Water bottle', 'Snacks'],
    icon: CoffeeIcon,
  },
  {
    templateKey: 'health',
    name: 'Health & Safety',
    defaultItemKeys: ['First aid kit', 'Masks'],
    icon: HeartPlusIcon,
  },
  {
    templateKey: 'others',
    name: 'Others',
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

export function usePackingViewModel() {
  const { t } = useTranslation()

  const { tripId } = useParams({ from: '/private/trips/$tripId/packing-list' })

  const { tripSummary, isTripLoading } = useGetTrip({ tripId })

  const queryClient = useQueryClient()

  const { packingList, isPackingListLoading } = useGetPackingList({
    tripId,
    select: packingList => {
      return {
        ...packingList,
        categories: sortByOrder(
          packingList.categories.map(category => ({
            ...category,
            items: ensureTrailingEmptyItem(sortByOrder(category.items)),
          })),
        ),
      }
    },
  })

  const { enqueueImmediateOperation, scheduleDebouncedOperation, flushDebouncedOperationByKey } =
    usePatchOperationsManager({ tripId, packingList })

  const [isCategoryDrawerOpen, setIsCategoryDrawerOpen] = useState(false)
  const [focusCategoryId, setFocusCategoryId] = useState<string | null>(null)

  const updatePackingList = useCallback(
    (updater: (packingList: PackingList) => PackingList) => {
      queryClient.setQueryData([QueryKeys.GetPackingList, tripId], updater)
    },
    [queryClient, tripId],
  )

  const toggleItem = useCallback(
    (categoryId: string, itemId: string) => {
      updatePackingList(prev => ({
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
              const nextCheckedValue = !item.checked

              enqueueImmediateOperation({
                type: 'item.upsert',
                categoryId,
                item: {
                  ...item,
                  checked: nextCheckedValue,
                },
              })

              return {
                ...item,
                checked: nextCheckedValue,
              }
            }),
          }
        }),
      }))
    },
    [enqueueImmediateOperation, updatePackingList],
  )

  const updateItemTitle = useCallback(
    (categoryId: string, itemId: string, title: string) => {
      updatePackingList(prev => ({
        ...prev,
        categories: prev.categories.map(category => {
          if (category.id !== categoryId) {
            return category
          }

          const item = category.items.find(i => i.id === itemId)

          const nextSortOrder = (category.items.at(-1)?.sortOrder ?? 0) + 1

          if (item === undefined) {
            const newItem = { id: itemId, title: title, checked: false, sortOrder: nextSortOrder }

            const updatedItems = [...category.items, newItem]

            scheduleDebouncedOperation(getItemTitleDebounceKey(categoryId, itemId), {
              type: 'item.upsert',
              categoryId,
              item: newItem,
            })

            return {
              ...category,
              items: ensureTrailingEmptyItem(updatedItems),
            }
          }

          const updateItem: PackingItem = {
            ...item,
            title: title,
            checked: title.length === 0 ? false : item.checked,
          }

          const updatedItems = category.items.map(item => {
            if (item.id !== itemId) {
              return item
            }

            return updateItem
          })

          scheduleDebouncedOperation(getItemTitleDebounceKey(categoryId, itemId), {
            type: 'item.upsert',
            categoryId,
            item: updateItem,
          })

          return {
            ...category,
            items: ensureTrailingEmptyItem(updatedItems),
          }
        }),
      }))
    },
    [scheduleDebouncedOperation, updatePackingList],
  )

  const flushItemTitle = useCallback(
    (categoryId: string, itemId: string) => {
      flushDebouncedOperationByKey(getItemTitleDebounceKey(categoryId, itemId))
    },
    [flushDebouncedOperationByKey],
  )

  const removeItem = useCallback(
    (categoryId: string, itemId: string) => {
      updatePackingList(prev => ({
        ...prev,
        categories: prev.categories.map(category => {
          if (category.id !== categoryId) {
            return category
          }

          return {
            ...category,
            items: ensureTrailingEmptyItem(category.items.filter(item => item.id !== itemId)),
          }
        }),
      }))

      enqueueImmediateOperation({
        type: 'item.delete',
        categoryId,
        itemId,
      })
    },
    [enqueueImmediateOperation, updatePackingList],
  )

  const removeCategory = useCallback(
    (categoryId: string) => {
      updatePackingList(prev => ({
        ...prev,
        categories: prev.categories.filter(category => category.id !== categoryId),
      }))

      enqueueImmediateOperation({
        type: 'category.delete',
        categoryId,
      })
    },
    [enqueueImmediateOperation, updatePackingList],
  )

  const addPredefinedCategory = (templateId: string) => {
    const selectedTemplate = categoryTemplates.find(template => template.templateKey === templateId)

    if (!selectedTemplate) {
      return null
    }

    const alreadyInTheList = packingList?.categories.some(
      category => category.templateKey === selectedTemplate.templateKey,
    )

    if (alreadyInTheList) {
      return null
    }

    const categoryId = uuidv7()

    const nextSortOrder = (packingList?.categories.at(-1)?.sortOrder ?? 0) + 1

    updatePackingList(prev => ({
      ...prev,
      categories: [
        ...prev.categories,
        {
          id: categoryId,
          name: selectedTemplate.name,
          templateKey: selectedTemplate.templateKey,
          sortOrder: nextSortOrder,
          items: [{ id: uuidv7(), title: '', checked: false, sortOrder: 1 }],
        },
      ],
    }))

    enqueueImmediateOperation({
      type: 'category.create',
      category: {
        id: categoryId,
        name: selectedTemplate.name,
        templateKey: selectedTemplate.templateKey,
        sortOrder: nextSortOrder,
      },
    })

    if (categoryId) {
      setIsCategoryDrawerOpen(false)
      setFocusCategoryId(categoryId)
    }

    return categoryId
  }

  const addCustomCategory = (name: string) => {
    const trimmedName = name.trim()
    if (!trimmedName) {
      return false
    }

    const categoryId = uuidv7()
    const nextSortOrder = (packingList?.categories.at(-1)?.sortOrder ?? 0) + 1

    updatePackingList(prev => ({
      ...prev,
      categories: [
        ...prev.categories,
        {
          id: categoryId,
          name: trimmedName,
          sortOrder: nextSortOrder,
          items: [{ id: uuidv7(), title: '', checked: false, sortOrder: 1 }],
        },
      ],
    }))

    enqueueImmediateOperation({
      type: 'category.create',
      category: {
        id: categoryId,
        name: trimmedName,
        sortOrder: nextSortOrder,
      },
    })

    if (categoryId) {
      setIsCategoryDrawerOpen(false)
      setFocusCategoryId(categoryId)
      return true
    }

    return false
  }

  const applyStarterTemplate = () => {
    if (packingList && packingList?.categories.length > 0) {
      return null
    }

    const templatePayloadCategories = categoryTemplates.map((template, categoryIndex) => ({
      id: template.templateKey,
      name: t(template.name),
      templateKey: template.templateKey,
      isCustom: false,
      sortOrder: categoryIndex,
      items: template.defaultItemKeys.map((itemKey, itemIndex) => ({
        id: uuidv7(),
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
      templateKey: category.templateKey,
      isCustom: false,
      sortOrder: category.sortOrder,
      items: ensureTrailingEmptyItem(category.items),
    }))

    updatePackingList(prev => ({
      ...prev,
      categories: [...prev.categories, ...templateLocalCategories],
    }))

    const firstCategoryId = templateLocalCategories.at(0)?.id

    if (firstCategoryId) {
      setFocusCategoryId(firstCategoryId)
    }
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
    if (!tripSummary?.startAt || !tripSummary?.endAt) {
      return t('No date')
    }

    const now = new Date()
    const startDate = new Date(tripSummary?.startAt)
    const endDate = new Date(tripSummary?.endAt)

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
  }, [tripSummary?.startAt, tripSummary?.endAt, t])

  const addedCategoryTemplateKeys = useMemo(
    () => new Set(packingList?.categories.map(category => category.templateKey ?? '')),
    [packingList?.categories],
  )

  const handleFirstEmptyFocused = useCallback((categoryId: string) => {
    setFocusCategoryId(prev => (prev === categoryId ? null : prev))
  }, [])

  const openCategoryDrawer = useCallback(() => setIsCategoryDrawerOpen(true), [])

  return {
    tripSummary,
    isTripLoading,
    packingList,
    isPackingListLoading,
    checkedCount,
    totalCount,
    hasAnyCategory,
    remainingTimeLabel,
    toggleItem,
    updateItemTitle,
    flushItemTitle,
    removeItem,
    removeCategory,
    addPredefinedCategory,
    addCustomCategory,
    applyStarterTemplate,
    focusCategoryId,
    handleFirstEmptyFocused,
    addedCategoryTemplateKeys,
    isCategoryDrawerOpen,
    setIsCategoryDrawerOpen,
    openCategoryDrawer,
  }
}

const sortByOrder = <T extends { sortOrder?: number }>(items: T[]) => {
  return [...items].sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0))
}

function ensureTrailingEmptyItem(items: PackingItem[]): PackingItem[] {
  if (items.length === 0) {
    return [{ id: uuidv7(), title: '', checked: false, sortOrder: 1 }]
  }

  const lastItem = items[items.length - 1]

  if (lastItem?.title.trim().length > 0) {
    return [...items, { id: uuidv7(), title: '', checked: false, sortOrder: (items.at(-1)?.sortOrder ?? 0) + 1 }]
  }

  return items
}

const usePatchOperationsManager = ({
  tripId,
  packingList,
}: {
  tripId: string
  packingList: PackingList | undefined
}) => {
  const queryClient = useQueryClient()
  const patchMutation = usePatchPackingList()

  const versionRef = useRef<number>(0)
  const queueRef = useRef<PackingPatchOperation[]>([])
  const isProcessingQueueRef = useRef(false)
  const debouncedOperationsRef = useRef<Map<string, DebouncedOperationEntry>>(new Map())
  const flushAllDebouncedOperationsRef = useRef<() => void>(() => {})

  useEffect(() => {
    if (packingList?.version) {
      versionRef.current = packingList.version
    }
  }, [packingList?.version])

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
          const response = await patchMutation.mutateAsync({
            tripId,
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
          break
        } catch (error) {
          console.error(error)
          if (attempt === MAX_AUTOSAVE_RETRY_ATTEMPTS) {
            queueRef.current = [...batch, ...queueRef.current]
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
  }, [tripId, patchMutation.mutateAsync, queryClient.invalidateQueries])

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

      for (const entry of debouncedOperationsRef.current.values()) {
        clearTimeout(entry.timeoutId)
      }

      debouncedOperationsRef.current.clear()
    }
  }, [])

  return {
    enqueueImmediateOperation,
    scheduleDebouncedOperation,
    flushDebouncedOperationByKey,
    flushAllDebouncedOperations,
  }
}

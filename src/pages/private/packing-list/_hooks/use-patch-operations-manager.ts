import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useCallback, useEffect, useRef } from 'react'
import type { PackingPatchOperation, PatchPackingListService } from '@/services/packing-lists'
import type { PackingList } from '@/types/packing.types'
import { QueryKeys } from '@/types/query-keys'
import { sleep } from '@/utils/sleep'

const AUTOSAVE_DEBOUNCE_MS = 750
const MAX_AUTOSAVE_RETRY_ATTEMPTS = 3

type DebouncedOperationEntry = {
  operation: PackingPatchOperation
  timeoutId: ReturnType<typeof setTimeout>
}

export const usePatchOperationsManager = ({
  tripId,
  packingList,
  patchPackingListService,
}: {
  tripId: string
  packingList: PackingList | undefined
  patchPackingListService: PatchPackingListService
}) => {
  const queryClient = useQueryClient()

  const patchMutation = useMutation({
    mutationFn: patchPackingListService,
  })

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
            baseVersion: versionRef.current,
            operations: batch,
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

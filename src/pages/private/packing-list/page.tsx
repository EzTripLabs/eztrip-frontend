import { useNavigate, useParams } from '@tanstack/react-router'
import { ArrowLeftIcon, BoxIcon } from 'lucide-react'
import { useCallback, useEffect, useId, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { useGetTrip } from '@/hooks/actions/use-get-trip'
import { PackingCategoryItem } from './_components/packing-category-item'
import { categoryTemplates, PackingCategoryPickerDrawer } from './_components/packing-category-picker-drawer'
import { PackingEmptyState } from './_components/packing-empty-state'
import { PackingPageLoading } from './_components/packing-page-loading'
import { PackingProgressCard } from './_components/packing-progress-card'
import { usePackingViewModel } from './page-model'

type SyncState = 'idle' | 'saving' | 'synced' | 'retrying' | 'error'

function resolveCategoryIcon(categoryId: string) {
  const template = categoryTemplates.find(item => item.id === categoryId)
  return template?.icon ?? BoxIcon
}

export function PackingPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { tripId } = useParams({ from: '/private/trips/$tripId/packing-list' })
  const { tripSummary, isTripLoading } = useGetTrip({ tripId })

  const [isCategoryDrawerOpen, setIsCategoryDrawerOpen] = useState(false)
  const [focusCategoryId, setFocusCategoryId] = useState<string | null>(null)

  const {
    packing,
    checkedCount,
    totalCount,
    hasAnyCategory,
    remainingTimeLabel,
    syncState,
    isPackingLoading,
    toggleItem,
    updateItemTitle,
    flushItemTitle,
    removeItem,
    removeCategory,
    addPredefinedCategory,
    addCustomCategory,
    applyStarterTemplate,
    retrySync,
  } = usePackingViewModel({
    tripId,
    startAt: tripSummary?.startAt,
    endAt: tripSummary?.endAt,
  })

  const addedCategoryIds = useMemo(
    () => new Set(packing?.categories.map(category => category.id)),
    [packing?.categories],
  )

  const handleToggle = useCallback(
    (categoryId: string, itemId: string) => {
      toggleItem(categoryId, itemId)
    },
    [toggleItem],
  )

  const handleItemTitleChange = useCallback(
    (categoryId: string, itemId: string, title: string) => {
      updateItemTitle(categoryId, itemId, title)
    },
    [updateItemTitle],
  )

  const handleItemBlur = useCallback(
    (categoryId: string, itemId: string) => {
      flushItemTitle(categoryId, itemId)
    },
    [flushItemTitle],
  )

  const handleRemoveItem = useCallback(
    (categoryId: string, itemId: string) => {
      removeItem(categoryId, itemId)
    },
    [removeItem],
  )

  const handleRemoveCategory = useCallback(
    (categoryId: string) => {
      removeCategory(categoryId)
    },
    [removeCategory],
  )

  const handleFirstEmptyFocused = useCallback((categoryId: string) => {
    setFocusCategoryId(prev => (prev === categoryId ? null : prev))
  }, [])

  const handleOpenCategoryDrawer = useCallback(() => setIsCategoryDrawerOpen(true), [])

  const handleAddPredefinedCategory = (templateId: string) => {
    const categoryId = addPredefinedCategory(templateId)

    if (categoryId) {
      setIsCategoryDrawerOpen(false)
      setFocusCategoryId(categoryId)
    }
  }

  const handleAddCustomCategory = (name: string) => {
    const categoryId = addCustomCategory(name)

    if (categoryId) {
      setIsCategoryDrawerOpen(false)
      setFocusCategoryId(categoryId)
      return true
    }

    return false
  }

  const handleApplyStarterTemplate = () => {
    const categoryId = applyStarterTemplate()

    if (categoryId) {
      setFocusCategoryId(categoryId)
    }
  }

  if ((!tripSummary && isTripLoading) || isPackingLoading) {
    return <PackingPageLoading />
  }

  if (!tripSummary) {
    return 'Not found'
  }

  return (
    <div className="w-full h-dvh flex flex-col items-center">
      <header className="min-h-16 px-4 py-2 w-full grid grid-cols-[24px_1fr_24px] items-center gap-1 border-b border-border">
        <button type="button" onClick={() => navigate({ to: '..' })}>
          <ArrowLeftIcon className="size-6" />
        </button>

        <h1 className="text-center text-xl font-semibold">{t('Packing list')}</h1>
      </header>

      <main className="w-full p-4 flex flex-col gap-4 overflow-y-hidden">
        <SyncStatusToast syncState={syncState} onRetry={retrySync} />

        <PackingProgressCard
          tripName={tripSummary.name}
          remainingTimeLabel={remainingTimeLabel}
          checkedCount={checkedCount}
          totalCount={totalCount}
          onAddCategoryClick={handleOpenCategoryDrawer}
        />

        {!hasAnyCategory && (
          <PackingEmptyState
            onCreateFirstCategoryClick={handleOpenCategoryDrawer}
            onApplyTemplateClick={handleApplyStarterTemplate}
          />
        )}

        {hasAnyCategory && (
          <div className="h-full flex flex-col gap-4 overflow-y-auto pb-2">
            {packing?.categories.map(category => (
              <PackingCategoryItem
                key={category.id}
                categoryId={category.id}
                category={category}
                CategoryIcon={resolveCategoryIcon(category.id)}
                onToggle={handleToggle}
                onItemTitleChange={handleItemTitleChange}
                onItemBlur={handleItemBlur}
                onRemoveItem={handleRemoveItem}
                onRemoveCategory={handleRemoveCategory}
                shouldAutoFocusFirstEmpty={focusCategoryId === category.id}
                onFirstEmptyFocused={handleFirstEmptyFocused}
              />
            ))}
          </div>
        )}
      </main>

      <PackingCategoryPickerDrawer
        open={isCategoryDrawerOpen}
        onOpenChange={setIsCategoryDrawerOpen}
        addedCategoryIds={addedCategoryIds}
        onAddPredefined={handleAddPredefinedCategory}
        onAddCustom={handleAddCustomCategory}
      />
    </div>
  )
}

type SyncStatusToastProps = {
  syncState: SyncState
  onRetry: () => void
}

export function SyncStatusToast({ syncState, onRetry }: SyncStatusToastProps) {
  const { t } = useTranslation()
  const toastId = useId()

  useEffect(() => {
    if (syncState === 'idle') return

    // Evita múltiplos toasts
    if (toastId) {
      toast.dismiss(toastId)
    }

    switch (syncState) {
      case 'saving':
        toast.loading(t('Saving...'), { id: toastId })
        break

      case 'synced':
        toast.success(t('Saved'), {
          id: toastId,
          duration: 2000,
        })
        break

      case 'retrying':
        toast.loading(t('Connection issue - retrying'), {
          id: toastId,
          description: '',
        })
        break

      case 'error':
        toast.error(t('Could not sync changes. They are queued.'), {
          id: toastId,
          action: {
            label: t('Retry now'),
            onClick: onRetry,
          },
        })
        break
    }
  }, [toastId, syncState, onRetry, t])

  return null
}

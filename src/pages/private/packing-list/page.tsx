import { useNavigate, useParams } from '@tanstack/react-router'
import { ArrowLeftIcon, BoxIcon } from 'lucide-react'
import { useCallback, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useGetTrip } from '@/hooks/actions/use-get-trip'
import { PackingCategoryItem } from './_components/packing-category-item'
import { PackingCategoryPickerDrawer } from './_components/packing-category-picker-drawer'
import { PackingEmptyState } from './_components/packing-empty-state'
import { PackingPageLoading } from './_components/packing-page-loading'
import { PackingProgressCard } from './_components/packing-progress-card'
import { categoryTemplates, usePackingViewModel } from './page-model'

function resolveCategoryIcon(templateKey: string | undefined) {
  const template = categoryTemplates.find(item => item.templateKey === templateKey)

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
    packingList,
    checkedCount,
    totalCount,
    hasAnyCategory,
    remainingTimeLabel,
    isPackingListLoading,
    toggleItem,
    updateItemTitle,
    flushItemTitle,
    removeItem,
    removeCategory,
    addPredefinedCategory,
    addCustomCategory,
    applyStarterTemplate,
  } = usePackingViewModel({
    tripId,
    startAt: tripSummary?.startAt,
    endAt: tripSummary?.endAt,
  })

  const addedCategoryTemplateKeys = useMemo(
    () => new Set(packingList?.categories.map(category => category.templateKey ?? '')),
    [packingList?.categories],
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

  if (isTripLoading || isPackingListLoading) {
    return <PackingPageLoading />
  }

  if (!tripSummary) {
    navigate({ to: '/trips/$tripId/not-found', params: params => params, from: '/trips/$tripId' })
    return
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
            {packingList?.categories.map(category => (
              <PackingCategoryItem
                key={category.id}
                categoryId={category.id}
                category={category}
                CategoryIcon={resolveCategoryIcon(category.templateKey)}
                onToggle={toggleItem}
                onItemTitleChange={updateItemTitle}
                onItemBlur={flushItemTitle}
                onRemoveItem={removeItem}
                onRemoveCategory={removeCategory}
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
        addedCategoryIds={addedCategoryTemplateKeys}
        onAddPredefined={handleAddPredefinedCategory}
        onAddCustom={handleAddCustomCategory}
      />
    </div>
  )
}

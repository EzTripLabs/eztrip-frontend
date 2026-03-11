import { useNavigate } from '@tanstack/react-router'
import { ArrowLeftIcon, BoxIcon } from 'lucide-react'
import { useTranslation } from 'react-i18next'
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

export function PackingListPageView({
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
}: ReturnType<typeof usePackingViewModel>) {
  const { t } = useTranslation()
  const navigate = useNavigate()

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
          onAddCategoryClick={openCategoryDrawer}
        />

        {!hasAnyCategory && (
          <PackingEmptyState
            onCreateFirstCategoryClick={openCategoryDrawer}
            onApplyTemplateClick={applyStarterTemplate}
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
        onAddPredefined={addPredefinedCategory}
        onAddCustom={addCustomCategory}
      />
    </div>
  )
}

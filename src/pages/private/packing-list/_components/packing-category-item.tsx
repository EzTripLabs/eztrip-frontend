import { XIcon } from 'lucide-react'
import type React from 'react'
import { memo, useCallback } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import type { PackingCategory } from '@/types/packing.types'
import { PackingItem } from './packing-item'

type PackingCategoryItemProps = {
  categoryId: string
  category: PackingCategory
  CategoryIcon: React.ElementType
  onToggle: (categoryId: string, itemId: string) => void
  onItemTitleChange: (categoryId: string, itemId: string, title: string) => void
  onItemBlur: (categoryId: string, itemId: string) => void
  onRemoveItem: (categoryId: string, itemId: string) => void
  onRemoveCategory: (categoryId: string) => void
  shouldAutoFocusFirstEmpty: boolean
  onFirstEmptyFocused: (categoryId: string) => void
}

export const PackingCategoryItem = memo(function PackingCategoryItem({
  categoryId,
  category,
  CategoryIcon,
  onToggle,
  onItemTitleChange,
  onItemBlur,
  onRemoveItem,
  onRemoveCategory,
  shouldAutoFocusFirstEmpty,
  onFirstEmptyFocused,
}: PackingCategoryItemProps) {
  const { t } = useTranslation()
  const categoryTestId = category.templateKey ?? categoryId

  const meaningfulItems = category.items.filter(item => item.title.trim())

  const checked = meaningfulItems.filter(item => item.checked).length

  const firstEmptyItemIndex = category.items.findIndex(item => !item.title.trim())

  const handleToggle = useCallback((itemId: string) => onToggle(categoryId, itemId), [onToggle, categoryId])

  const handleTitleChange = useCallback(
    (itemId: string, title: string) => onItemTitleChange(categoryId, itemId, title),
    [onItemTitleChange, categoryId],
  )

  const handleItemBlur = useCallback((itemId: string) => onItemBlur(categoryId, itemId), [onItemBlur, categoryId])

  const handleRemoveItem = useCallback((itemId: string) => onRemoveItem(categoryId, itemId), [onRemoveItem, categoryId])

  const handleItemFocus = useCallback(() => onFirstEmptyFocused(categoryId), [onFirstEmptyFocused, categoryId])

  return (
    <section
      className="relative w-full flex flex-col bg-card rounded-lg border shadow-sm"
      data-testid={`packing-category-${categoryTestId}`}
    >
      <div className="sticky -top-1 w-full p-4 pb-3 flex items-center gap-2 bg-card rounded-lg">
        <CategoryIcon className="size-5 shrink-0" />

        <h2 className="text-base font-medium truncate" data-testid={`packing-category-title-${categoryTestId}`}>
          {category.templateKey ? t(category.name) : category.name}
        </h2>

        <span
          className="mt-0.5 text-xs text-primary rounded-full shrink-0"
          data-testid={`packing-category-progress-${categoryTestId}`}
        >
          {checked}/{meaningfulItems.length}
        </span>

        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label={t('Remove category {{categoryName}}', {
            categoryName: category.name,
          })}
          className="ml-auto flex items-center justify-center text-card-foreground"
          onClick={() => onRemoveCategory(categoryId)}
          data-testid={`packing-remove-category-${categoryTestId}`}
        >
          <XIcon className="size-6 shrink-0" />
        </Button>
      </div>

      <div className="w-full flex flex-col gap-2 bg-card rounded-xl p-4 pt-0">
        {category.items.map((item, index) => (
          <PackingItem
            key={item.id}
            itemId={item.id}
            title={item.title}
            checked={item.checked}
            onToggle={handleToggle}
            onTitleChange={handleTitleChange}
            onBlur={handleItemBlur}
            onRemove={handleRemoveItem}
            autoFocus={shouldAutoFocusFirstEmpty && firstEmptyItemIndex === index}
            onFocused={handleItemFocus}
          />
        ))}
      </div>
    </section>
  )
})
